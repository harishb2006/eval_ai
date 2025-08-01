const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Assignment title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Assignment description is required'],
    trim: true
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    enum: ['Programming', 'Mathematics', 'Science', 'Literature', 'History', 'Business', 'Design', 'Other'],
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate'
  },
  type: {
    type: String,
    enum: ['Code', 'Essay', 'Multiple Choice', 'Problem Solving', 'Creative', 'Analysis'],
    required: true
  },
  requirements: [{
    type: String,
    trim: true
  }],
  hints: [{
    type: String,
    trim: true
  }],
  expectedOutput: {
    type: String,
    trim: true
  },
  rubric: {
    criteria: [{
      name: String,
      description: String,
      maxPoints: Number
    }],
    totalPoints: {
      type: Number,
      default: 100
    }
  },
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['link', 'video', 'document', 'image']
    }
  }],
  timeLimit: {
    type: Number, // in minutes
    default: 60
  },
  allowImages: {
    type: Boolean,
    default: true
  },
  codeLanguage: {
    type: String,
    enum: ['javascript', 'python', 'java', 'cpp', 'html', 'css', 'sql', 'other'],
    required: function() {
      return this.type === 'Code';
    }
  },
  generatedBy: {
    type: String,
    default: 'AI'
  },
  createdBy: {
    type: String,
    default: 'System'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for search functionality
assignmentSchema.index({ 
  title: 'text', 
  description: 'text', 
  subject: 'text', 
  tags: 'text' 
});

module.exports = mongoose.model('Assignment', assignmentSchema);
