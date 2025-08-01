import React, { useState } from 'react';
import { assignmentAPI } from '../services/api';
import { BookOpen, Loader, Copy, ExternalLink } from 'lucide-react';

export const GenerateAssignment = () => {
  const [formData, setFormData] = useState({
    subject: '',
    difficulty: 'Intermediate',
    type: '',
    topic: '',
    additionalRequirements: '',
    timeLimit: 60,
    codeLanguage: ''
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const subjects = [
    'Programming', 'Mathematics', 'Science', 'Literature', 
    'History', 'Business', 'Design', 'Other'
  ];

  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];

  const types = [
    'Code', 'Essay', 'Multiple Choice', 'Problem Solving', 'Creative', 'Analysis'
  ];

  const codeLanguages = [
    'javascript', 'python', 'java', 'cpp', 'html', 'css', 'sql', 'other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      // Filter out empty fields
      const cleanData = Object.fromEntries(
        Object.entries(formData).filter(([, value]) => value !== '')
      );

      const response = await assignmentAPI.generateAssignment(cleanData);
      setResult(response.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">
          <BookOpen size={32} />
          Generate Assignment
        </h1>
        <p className="card-description">
          Use AI to create customized assignments for any subject and difficulty level
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Subject *</label>
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select Subject</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Difficulty</label>
            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              className="form-select"
            >
              {difficulties.map(difficulty => (
                <option key={difficulty} value={difficulty}>{difficulty}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Assignment Type *</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select Type</option>
              {types.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {formData.type === 'Code' && (
            <div className="form-group">
              <label className="form-label">Programming Language</label>
              <select
                name="codeLanguage"
                value={formData.codeLanguage}
                onChange={handleChange}
                className="form-select"
              >
                <option value="">Select Language</option>
                {codeLanguages.map(lang => (
                  <option key={lang} value={lang}>
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Time Limit (minutes)</label>
            <input
              type="number"
              name="timeLimit"
              value={formData.timeLimit}
              onChange={handleChange}
              className="form-input"
              min="5"
              max="300"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Topic/Focus Area</label>
          <input
            type="text"
            name="topic"
            value={formData.topic}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., Arrays, Functions, World War II, etc."
          />
        </div>

        <div className="form-group">
          <label className="form-label">Additional Requirements</label>
          <textarea
            name="additionalRequirements"
            value={formData.additionalRequirements}
            onChange={handleChange}
            className="form-textarea"
            placeholder="Any specific requirements or constraints..."
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading && <Loader className="loading" size={20} />}
          {loading ? 'Generating...' : 'Generate Assignment'}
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>✅ Assignment Generated Successfully!</h3>
            <button
              onClick={() => copyToClipboard(result._id)}
              className="btn btn-secondary"
              style={{ padding: '0.5rem 1rem' }}
            >
              <Copy size={16} />
              Copy ID
            </button>
          </div>
          
          <p><strong>Assignment ID:</strong> {result._id}</p>
          
          <div className="assignment-display">
            <h3>{result.title}</h3>
            
            <div className="assignment-section">
              <h4>Description:</h4>
              <p>{result.description}</p>
            </div>

            <div className="assignment-section">
              <h4>Requirements:</h4>
              <ul>
                {result.requirements?.map((req, index) => (
                  <li key={index}>{req}</li>
                )) || <li>No specific requirements</li>}
              </ul>
            </div>

            <div className="assignment-section">
              <h4>Hints:</h4>
              <ul>
                {result.hints?.map((hint, index) => (
                  <li key={index}>{hint}</li>
                )) || <li>No hints provided</li>}
              </ul>
            </div>

            <div className="assignment-section">
              <h4>Expected Output:</h4>
              <p>{result.expectedOutput || 'Not specified'}</p>
            </div>

            {result.rubric && (
              <div className="assignment-section">
                <h4>Evaluation Rubric:</h4>
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Total Points: {result.rubric.totalPoints}</strong>
                  {result.rubric.criteria && (
                    <ul style={{ marginTop: '0.5rem' }}>
                      {result.rubric.criteria.map((criteria, index) => (
                        <li key={index}>
                          <strong>{criteria.name}</strong> ({criteria.maxPoints} pts): {criteria.description}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {result.resources && result.resources.length > 0 && (
              <div className="assignment-section">
                <h4>Resources:</h4>
                <ul>
                  {result.resources.map((resource, index) => (
                    <li key={index}>
                      <a href={resource.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={16} style={{ marginRight: '0.5rem' }} />
                        {resource.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="assignment-section">
              <h4>Assignment Details:</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                <div>
                  <strong>Subject:</strong> {result.subject}
                </div>
                <div>
                  <strong>Difficulty:</strong> {result.difficulty}
                </div>
                <div>
                  <strong>Type:</strong> {result.type}
                </div>
                <div>
                  <strong>Time Limit:</strong> {result.timeLimit} minutes
                </div>
                {result.codeLanguage && (
                  <div>
                    <strong>Language:</strong> {result.codeLanguage}
                  </div>
                )}
              </div>
            </div>

            {result.tags && result.tags.length > 0 && (
              <div className="assignment-section">
                <h4>Tags:</h4>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {result.tags.map((tag, index) => (
                    <span key={index} style={{
                      background: '#e0e7ff',
                      color: '#3730a3',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.875rem'
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
