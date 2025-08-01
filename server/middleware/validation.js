const { body, param, query } = require('express-validator');

// Assignment generation validation
const validateAssignmentGeneration = [
  body('subject')
    .isIn(['Programming', 'Mathematics', 'Science', 'Literature', 'History', 'Business', 'Design', 'Other'])
    .withMessage('Invalid subject'),
  body('difficulty')
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Invalid difficulty level'),
  body('type')
    .isIn(['Code', 'Essay', 'Multiple Choice', 'Problem Solving', 'Creative', 'Analysis'])
    .withMessage('Invalid assignment type'),
  body('topic')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Topic must be between 2 and 100 characters'),
  body('timeLimit')
    .optional()
    .isInt({ min: 5, max: 300 })
    .withMessage('Time limit must be between 5 and 300 minutes'),
  body('codeLanguage')
    .optional()
    .isIn(['javascript', 'python', 'java', 'cpp', 'html', 'css', 'sql', 'other'])
    .withMessage('Invalid programming language'),
  body('additionalRequirements')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Additional requirements cannot exceed 500 characters')
];

// Submission validation
const validateSubmission = [
  body('assignmentId')
    .isMongoId()
    .withMessage('Invalid assignment ID'),
  body('studentName')
    .isString()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Student name must be between 2 and 50 characters'),
  body('studentEmail')
    .optional({ values: 'falsy' })
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('content.text')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Text content cannot exceed 10000 characters'),
  body('content.code')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50000 })
    .withMessage('Code content cannot exceed 50000 characters'),
  body('content.language')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Language must be specified for code submissions'),
  body('timeSpent')
    .optional()
    .isInt({ min: 0, max: 1000 })
    .withMessage('Time spent must be between 0 and 1000 minutes')
];

// Assignment update validation
const validateAssignmentUpdate = [
  body('title')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Invalid difficulty level'),
  body('timeLimit')
    .optional()
    .isInt({ min: 5, max: 300 })
    .withMessage('Time limit must be between 5 and 300 minutes'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value')
];

// Code explanation validation
const validateCodeExplanation = [
  body('code')
    .isString()
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Code is required and cannot exceed 10000 characters'),
  body('language')
    .isString()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Programming language is required')
];

// MongoDB ID validation
const validateMongoId = (field) => [
  param(field)
    .isMongoId()
    .withMessage(`Invalid ${field}`)
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

// Search validation
const validateSearch = [
  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be between 1 and 100 characters'),
  query('subject')
    .optional()
    .isIn(['Programming', 'Mathematics', 'Science', 'Literature', 'History', 'Business', 'Design', 'Other'])
    .withMessage('Invalid subject filter'),
  query('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Invalid difficulty filter'),
  query('type')
    .optional()
    .isIn(['Code', 'Essay', 'Multiple Choice', 'Problem Solving', 'Creative', 'Analysis'])
    .withMessage('Invalid type filter')
];

module.exports = {
  validateAssignmentGeneration,
  validateSubmission,
  validateAssignmentUpdate,
  validateCodeExplanation,
  validateMongoId,
  validatePagination,
  validateSearch
};
