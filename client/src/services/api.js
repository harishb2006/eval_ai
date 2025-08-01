import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Assignment API
export const assignmentAPI = {
  // Generate new assignment
  generateAssignment: async (data) => {
    const response = await api.post('/assignments/generate', data);
    return response.data;
  },

  // Get all assignments
  getAllAssignments: async (params = {}) => {
    const response = await api.get('/assignments', { params });
    return response.data;
  },

  // Get assignment by ID
  getAssignmentById: async (id) => {
    const response = await api.get(`/assignments/${id}`);
    return response.data;
  },

  // Update assignment
  updateAssignment: async (id, data) => {
    const response = await api.put(`/assignments/${id}`, data);
    return response.data;
  },

  // Delete assignment
  deleteAssignment: async (id) => {
    const response = await api.delete(`/assignments/${id}`);
    return response.data;
  },

  // Get subjects
  getSubjects: async () => {
    const response = await api.get('/assignments/subjects');
    return response.data;
  },
};

// Submission API
export const submissionAPI = {
  // Submit assignment
  submitAssignment: async (data) => {
    const formData = new FormData();
    
    Object.keys(data).forEach(key => {
      if (key === 'files') {
        // Handle file uploads
        if (data.files && data.files.length > 0) {
          Array.from(data.files).forEach(file => {
            formData.append('files', file);
          });
        }
      } else if (key === 'content') {
        // Flatten content object to match backend validation
        if (data.content.text) {
          formData.append('content.text', data.content.text);
        }
        if (data.content.code) {
          formData.append('content.code', data.content.code);
        }
        if (data.content.language) {
          formData.append('content.language', data.content.language);
        }
      } else {
        formData.append(key, data[key]);
      }
    });

    const response = await api.post('/submissions', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Evaluate submission
  evaluateSubmission: async (id) => {
    const response = await api.post(`/submissions/${id}/evaluate`);
    return response.data;
  },

  // Get submission by ID
  getSubmissionById: async (id) => {
    const response = await api.get(`/submissions/${id}`);
    return response.data;
  },

  // Get submissions by assignment
  getSubmissionsByAssignment: async (assignmentId, params = {}) => {
    const response = await api.get(`/submissions/assignment/${assignmentId}`, { params });
    return response.data;
  },

  // Get submissions by student
  getSubmissionsByStudent: async (email, params = {}) => {
    const response = await api.get(`/submissions/student/${email}`, { params });
    return response.data;
  },

  // Analyze image
  analyzeImage: async (imageFile, context = '') => {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('context', context);

    const response = await api.post('/submissions/analyze-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Explain code
  explainCode: async (code, language) => {
    const response = await api.post('/submissions/explain-code', { code, language });
    return response.data;
  },

  // Get statistics
  getStatistics: async () => {
    const response = await api.get('/submissions/stats/overview');
    return response.data;
  },
};

// Error handling interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    console.error('Error response:', error.response?.data);
    if (error.response) {
      // Server responded with error status
      const errorMessage = error.response.data.message || 
                          (error.response.data.errors && error.response.data.errors.map(e => e.msg).join(', ')) ||
                          'Server error';
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('No response from server. Make sure the backend is running.');
    } else {
      // Something else happened
      throw new Error('Request failed');
    }
  }
);

export default api;
