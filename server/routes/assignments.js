const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { 
  validateAssignmentGeneration,
  validateAssignmentUpdate,
  validateMongoId,
  validatePagination,
  validateSearch
} = require('../middleware/validation');

// Generate new assignment
router.post('/generate', 
  validateAssignmentGeneration,
  assignmentController.generateAssignment
);

// Get all assignments with filtering and pagination
router.get('/', 
  validatePagination,
  validateSearch,
  assignmentController.getAllAssignments
);

// Get assignment subjects
router.get('/subjects', 
  assignmentController.getSubjects
);

// Get assignment by ID
router.get('/:id', 
  validateMongoId('id'),
  assignmentController.getAssignmentById
);

// Update assignment
router.put('/:id', 
  validateMongoId('id'),
  validateAssignmentUpdate,
  assignmentController.updateAssignment
);

// Delete assignment (soft delete)
router.delete('/:id', 
  validateMongoId('id'),
  assignmentController.deleteAssignment
);

module.exports = router;
