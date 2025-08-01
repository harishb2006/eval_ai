const Assignment = require('../models/Assignment');
const geminiService = require('../services/geminiService');
const { validationResult } = require('express-validator');

class AssignmentController {
  // Generate a new assignment using AI
  async generateAssignment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation errors',
          errors: errors.array()
        });
      }

      const { 
        subject, 
        difficulty, 
        type, 
        topic, 
        additionalRequirements,
        timeLimit,
        codeLanguage 
      } = req.body;

      // Create detailed prompt for AI
      let prompt = `Generate a ${difficulty} level ${type} assignment for ${subject}`;
      if (topic) prompt += ` focusing on ${topic}`;
      if (codeLanguage && type === 'Code') prompt += ` using ${codeLanguage}`;
      if (timeLimit) prompt += `. Time limit: ${timeLimit} minutes`;
      if (additionalRequirements) prompt += `. Additional requirements: ${additionalRequirements}`;

      // Generate assignment using Gemini AI
      const aiResponse = await geminiService.generateAssignment(prompt);

      // Create assignment in database
      const assignment = new Assignment({
        ...aiResponse,
        subject,
        difficulty,
        type,
        timeLimit: timeLimit || 60,
        codeLanguage: type === 'Code' ? codeLanguage : undefined
      });

      await assignment.save();

      res.status(201).json({
        success: true,
        message: 'Assignment generated successfully',
        data: assignment
      });

    } catch (error) {
      console.error('Generate assignment error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate assignment'
      });
    }
  }

  // Get all assignments
  async getAllAssignments(req, res) {
    try {
      const { 
        page = 1, 
        limit = 10, 
        subject, 
        difficulty, 
        type, 
        search 
      } = req.query;

      const query = { isActive: true };
      
      if (subject) query.subject = subject;
      if (difficulty) query.difficulty = difficulty;
      if (type) query.type = type;
      if (search) {
        query.$text = { $search: search };
      }

      const assignments = await Assignment.find(query)
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .select('-__v');

      const total = await Assignment.countDocuments(query);

      res.json({
        success: true,
        data: {
          assignments,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: parseInt(limit)
          }
        }
      });

    } catch (error) {
      console.error('Get assignments error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch assignments'
      });
    }
  }

  // Get assignment by ID
  async getAssignmentById(req, res) {
    try {
      const { id } = req.params;

      const assignment = await Assignment.findById(id);

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found'
        });
      }

      res.json({
        success: true,
        data: assignment
      });

    } catch (error) {
      console.error('Get assignment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch assignment'
      });
    }
  }

  // Update assignment
  async updateAssignment(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const assignment = await Assignment.findByIdAndUpdate(
        id,
        updates,
        { new: true, runValidators: true }
      );

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found'
        });
      }

      res.json({
        success: true,
        message: 'Assignment updated successfully',
        data: assignment
      });

    } catch (error) {
      console.error('Update assignment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update assignment'
      });
    }
  }

  // Delete assignment
  async deleteAssignment(req, res) {
    try {
      const { id } = req.params;

      const assignment = await Assignment.findByIdAndUpdate(
        id,
        { isActive: false },
        { new: true }
      );

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found'
        });
      }

      res.json({
        success: true,
        message: 'Assignment deleted successfully'
      });

    } catch (error) {
      console.error('Delete assignment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete assignment'
      });
    }
  }

  // Get assignment subjects
  async getSubjects(req, res) {
    try {
      const subjects = await Assignment.distinct('subject');
      
      res.json({
        success: true,
        data: subjects
      });

    } catch (error) {
      console.error('Get subjects error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch subjects'
      });
    }
  }
}

module.exports = new AssignmentController();
