const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const geminiService = require('../services/geminiService');
const { validationResult } = require('express-validator');

class SubmissionController {
  // Submit assignment
  async submitAssignment(req, res) {
    try {
      console.log('=== SUBMISSION DEBUG ===');
      console.log('Request body:', req.body);
      console.log('Request files:', req.files);
      
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Validation errors:', errors.array());
        return res.status(400).json({
          success: false,
          message: 'Validation errors',
          errors: errors.array()
        });
      }

      const { 
        assignmentId, 
        studentName, 
        studentEmail, 
        timeSpent 
      } = req.body;

      // Reconstruct content object from flattened fields
      const content = {};
      if (req.body['content.text']) {
        content.text = req.body['content.text'];
      }
      if (req.body['content.code']) {
        content.code = req.body['content.code'];
      }
      if (req.body['content.language']) {
        content.language = req.body['content.language'];
      }

      // Check if assignment exists
      const assignment = await Assignment.findById(assignmentId);
      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found'
        });
      }

      // Handle file attachments
      const attachments = [];
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          attachments.push({
            filename: file.filename,
            originalName: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            path: file.path
          });
        });
      }

      // Create submission
      const submission = new Submission({
        assignmentId,
        studentName,
        studentEmail,
        content,
        attachments,
        timeSpent: timeSpent || 0,
        status: 'submitted'
      });

      await submission.save();

      res.status(201).json({
        success: true,
        message: 'Assignment submitted successfully',
        data: submission
      });

    } catch (error) {
      console.error('Submit assignment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit assignment'
      });
    }
  }

  // Evaluate submission using AI
  async evaluateSubmission(req, res) {
    try {
      const { id } = req.params;

      const submission = await Submission.findById(id).populate('assignmentId');
      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
      }

      if (submission.status === 'evaluated') {
        return res.status(400).json({
          success: false,
          message: 'Submission already evaluated'
        });
      }

      // Update status to evaluating
      submission.status = 'evaluating';
      await submission.save();

      try {
        // Get AI evaluation
        const evaluation = await geminiService.evaluateSubmission(
          submission.assignmentId,
          submission
        );

        // Update submission with evaluation
        submission.evaluation = {
          ...evaluation,
          evaluatedAt: new Date(),
          evaluatedBy: 'AI'
        };
        submission.status = 'evaluated';

        await submission.save();

        res.json({
          success: true,
          message: 'Submission evaluated successfully',
          data: submission
        });

      } catch (evaluationError) {
        // Reset status if evaluation fails
        submission.status = 'submitted';
        await submission.save();
        throw evaluationError;
      }

    } catch (error) {
      console.error('Evaluate submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to evaluate submission'
      });
    }
  }

  // Get all submissions for an assignment
  async getSubmissionsByAssignment(req, res) {
    try {
      const { assignmentId } = req.params;
      const { page = 1, limit = 10, status } = req.query;

      const query = { assignmentId };
      if (status) query.status = status;

      const submissions = await Submission.find(query)
        .populate('assignmentId', 'title type subject')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await Submission.countDocuments(query);

      res.json({
        success: true,
        data: {
          submissions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: parseInt(limit)
          }
        }
      });

    } catch (error) {
      console.error('Get submissions error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch submissions'
      });
    }
  }

  // Get submission by ID
  async getSubmissionById(req, res) {
    try {
      const { id } = req.params;

      const submission = await Submission.findById(id)
        .populate('assignmentId');

      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
      }

      res.json({
        success: true,
        data: submission
      });

    } catch (error) {
      console.error('Get submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch submission'
      });
    }
  }

  // Get submissions by student email
  async getSubmissionsByStudent(req, res) {
    try {
      const { email } = req.params;
      const { page = 1, limit = 10 } = req.query;

      const submissions = await Submission.find({ studentEmail: email })
        .populate('assignmentId', 'title type subject difficulty')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await Submission.countDocuments({ studentEmail: email });

      res.json({
        success: true,
        data: {
          submissions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: parseInt(limit)
          }
        }
      });

    } catch (error) {
      console.error('Get student submissions error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch student submissions'
      });
    }
  }

  // Analyze uploaded image
  async analyzeImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image uploaded'
        });
      }

      const { context = 'assignment submission' } = req.body;

      const analysis = await geminiService.analyzeImage(req.file, context);

      res.json({
        success: true,
        message: 'Image analyzed successfully',
        data: {
          analysis,
          imageInfo: {
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size
          }
        }
      });

    } catch (error) {
      console.error('Analyze image error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to analyze image'
      });
    }
  }

  // Explain code submission
  async explainCode(req, res) {
    try {
      const { code, language } = req.body;

      if (!code || !language) {
        return res.status(400).json({
          success: false,
          message: 'Code and language are required'
        });
      }

      const explanation = await geminiService.generateCodeExplanation(code, language);

      res.json({
        success: true,
        message: 'Code explained successfully',
        data: {
          explanation,
          code,
          language
        }
      });

    } catch (error) {
      console.error('Explain code error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to explain code'
      });
    }
  }

  // Get submission statistics
  async getStatistics(req, res) {
    try {
      const totalSubmissions = await Submission.countDocuments();
      const evaluatedSubmissions = await Submission.countDocuments({ status: 'evaluated' });
      const pendingSubmissions = await Submission.countDocuments({ status: 'submitted' });

      // Average score calculation
      const avgScoreResult = await Submission.aggregate([
        { $match: { 'evaluation.score': { $exists: true } } },
        { $group: { _id: null, avgScore: { $avg: '$evaluation.score' } } }
      ]);

      const avgScore = avgScoreResult.length > 0 ? avgScoreResult[0].avgScore : 0;

      // Submissions by subject
      const submissionsBySubject = await Submission.aggregate([
        {
          $lookup: {
            from: 'assignments',
            localField: 'assignmentId',
            foreignField: '_id',
            as: 'assignment'
          }
        },
        { $unwind: '$assignment' },
        {
          $group: {
            _id: '$assignment.subject',
            count: { $sum: 1 }
          }
        }
      ]);

      res.json({
        success: true,
        data: {
          totalSubmissions,
          evaluatedSubmissions,
          pendingSubmissions,
          averageScore: Math.round(avgScore * 100) / 100,
          submissionsBySubject
        }
      });

    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch statistics'
      });
    }
  }
}

module.exports = new SubmissionController();
