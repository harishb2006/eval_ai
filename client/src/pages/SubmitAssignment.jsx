import React, { useState } from 'react';
import { submissionAPI } from '../services/api';
import { Upload, Loader, FileText, Code, Paperclip, X } from 'lucide-react';

export const SubmitAssignment = () => {
  const [formData, setFormData] = useState({
    assignmentId: '',
    studentName: '',
    studentEmail: '',
    content: {
      text: '',
      code: '',
      language: ''
    },
    timeSpent: 0
  });

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('content.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        content: {
          ...prev.content,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleFileSelect = (selectedFiles) => {
    const newFiles = Array.from(selectedFiles).slice(0, 5); // Limit to 5 files
    setFiles(prev => [...prev, ...newFiles].slice(0, 5));
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFiles = e.dataTransfer.files;
    handleFileSelect(droppedFiles);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const submissionData = {
        ...formData,
        files: files
      };

      const response = await submissionAPI.submitAssignment(submissionData);
      setResult(response.data);
      
      // Reset form
      setFormData({
        assignmentId: '',
        studentName: '',
        studentEmail: '',
        content: { text: '', code: '', language: '' },
        timeSpent: 0
      });
      setFiles([]);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">
          <Upload size={32} />
          Submit Assignment
        </h1>
        <p className="card-description">
          Submit your completed assignment with text, code, and file attachments
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Assignment ID *</label>
            <input
              type="text"
              name="assignmentId"
              value={formData.assignmentId}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter assignment ID"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Student Name *</label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter your full name"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email (optional)</label>
          <input
            type="email"
            name="studentEmail"
            value={formData.studentEmail}
            onChange={handleChange}
            className="form-input"
            placeholder="your.email@example.com"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <FileText size={18} />
            Text Submission
          </label>
          <textarea
            name="content.text"
            value={formData.content.text}
            onChange={handleChange}
            className="form-textarea"
            placeholder="Write your answer here..."
            style={{ minHeight: '150px' }}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <Code size={18} />
            Code Submission
          </label>
          <textarea
            name="content.code"
            value={formData.content.code}
            onChange={handleChange}
            className="form-textarea"
            placeholder="Paste your code here..."
            style={{ 
              minHeight: '200px', 
              fontFamily: 'Monaco, Consolas, "Courier New", monospace',
              fontSize: '14px'
            }}
          />
        </div>

        {formData.content.code && (
          <div className="form-group">
            <label className="form-label">Programming Language</label>
            <input
              type="text"
              name="content.language"
              value={formData.content.language}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g., javascript, python, java"
            />
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Time Spent (minutes)</label>
          <input
            type="number"
            name="timeSpent"
            value={formData.timeSpent}
            onChange={handleChange}
            className="form-input"
            min="0"
            placeholder="How long did you work on this?"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <Paperclip size={18} />
            File Attachments
          </label>
          <div
            className={`file-upload ${dragOver ? 'dragover' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => document.getElementById('fileInput').click()}
          >
            <input
              id="fileInput"
              type="file"
              multiple
              style={{ display: 'none' }}
              accept="image/*,.pdf,.doc,.docx,.txt"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
            <div>
              <Upload size={48} style={{ margin: '0 auto 1rem', color: '#9ca3af' }} />
              <p>Click to upload files or drag and drop</p>
              <p style={{ fontSize: '0.9rem', color: '#6b7280', marginTop: '0.5rem' }}>
                Images, PDFs, Documents (Max 5 files, 10MB each)
              </p>
            </div>
          </div>

          {files.length > 0 && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
              <strong>Selected files:</strong>
              <div style={{ marginTop: '0.5rem' }}>
                {files.map((file, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem',
                    borderBottom: index < files.length - 1 ? '1px solid #e5e7eb' : 'none'
                  }}>
                    <span>
                      {file.name} ({formatFileSize(file.size)})
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: '0.25rem'
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading && <Loader className="loading" size={20} />}
          {loading ? 'Submitting...' : 'Submit Assignment'}
        </button>
      </form>

      {error && (
        <div className="alert alert-error">
          <h3>❌ Error</h3>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="alert alert-success">
          <h3>✅ Assignment Submitted Successfully!</h3>
          <p><strong>Submission ID:</strong> {result._id}</p>
          <p>Your assignment has been submitted and is ready for evaluation.</p>
          <div style={{ marginTop: '1rem' }}>
            <p><strong>Student:</strong> {result.studentName}</p>
            {result.studentEmail && <p><strong>Email:</strong> {result.studentEmail}</p>}
            <p><strong>Submitted:</strong> {new Date(result.submittedAt).toLocaleString()}</p>
            {result.attachments && result.attachments.length > 0 && (
              <p><strong>Attachments:</strong> {result.attachments.length} file(s)</p>
            )}
          </div>
          <div style={{ marginTop: '1rem' }}>
            <button 
              className="btn btn-secondary"
              onClick={() => window.location.href = `/evaluate?id=${result._id}`}
            >
              Evaluate This Submission
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
