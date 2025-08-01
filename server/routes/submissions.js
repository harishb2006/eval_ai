const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const { uploadMultiple, uploadImage, handleUploadError } = require('../middleware/upload');
const { 
  validateSubmission,
  validateCodeExplanation,
  validateMongoId,
  validatePagination
} = require('../middleware/validation');

// Submit assignment
router.post('/', 
  uploadMultiple,
  handleUploadError,
  validateSubmission,
  submissionController.submitAssignment
);

// Evaluate submission
router.post('/:id/evaluate', 
  validateMongoId('id'),
  submissionController.evaluateSubmission
);

// Get submission by ID
router.get('/:id', 
  validateMongoId('id'),
  submissionController.getSubmissionById
);

// Get submissions by assignment
router.get('/assignment/:assignmentId', 
  validateMongoId('assignmentId'),
  validatePagination,
  submissionController.getSubmissionsByAssignment
);

// Get submissions by student email
router.get('/student/:email', 
  validatePagination,
  submissionController.getSubmissionsByStudent
);

// Analyze uploaded image
router.post('/analyze-image', 
  uploadImage,
  handleUploadError,
  submissionController.analyzeImage
);

// Explain code
router.post('/explain-code', 
  validateCodeExplanation,
  submissionController.explainCode
);

// Get submission statistics
router.get('/stats/overview', 
  submissionController.getStatistics
);

module.exports = router;
