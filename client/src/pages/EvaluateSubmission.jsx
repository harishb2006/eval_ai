import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { submissionAPI } from '../services/api';
import { CheckCircle, Loader, Award, TrendingUp, AlertCircle, FileText, Code } from 'lucide-react';

export const EvaluateSubmission = () => {
  const [searchParams] = useSearchParams();
  const [submissionId, setSubmissionId] = useState(searchParams.get('id') || '');
  const [loading, setLoading] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (searchParams.get('id')) {
      setSubmissionId(searchParams.get('id'));
    }
  }, [searchParams]);

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!submissionId.trim()) {
      setError('Please enter a submission ID');
      return;
    }

    setLoading(true);
    setError('');
    setSubmission(null);

    try {
      const response = await submissionAPI.evaluateSubmission(submissionId);
      setSubmission(response.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#10b981';
    if (score >= 80) return '#f59e0b';
    if (score >= 70) return '#ef4444';
    return '#6b7280';
  };

  const getScoreEmoji = (score) => {
    if (score >= 90) return '🏆';
    if (score >= 80) return '👏';
    if (score >= 70) return '👍';
    return '📚';
  };

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">
          <CheckCircle size={32} />
          Evaluate Submission
        </h1>
        <p className="card-description">
          Get detailed AI-powered evaluation and feedback for student submissions
        </p>
      </div>

      <form onSubmit={handleEvaluate}>
        <div className="form-group">
          <label className="form-label">Submission ID *</label>
          <input
            type="text"
            value={submissionId}
            onChange={(e) => setSubmissionId(e.target.value)}
            className="form-input"
            placeholder="Enter submission ID to evaluate"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading && <Loader className="loading" size={20} />}
          {loading ? 'Evaluating with AI...' : 'Evaluate Submission'}
        </button>
      </form>

      {error && (
        <div className="alert alert-error">
          <h3>❌ Error</h3>
          <p>{error}</p>
        </div>
      )}

      {submission && (
        <div style={{ marginTop: '2rem' }}>
          {/* Submission Info */}
          <div className="card" style={{ background: '#f8fafc', marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Submission Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <strong>Student:</strong> {submission.studentName}
              </div>
              {submission.studentEmail && (
                <div>
                  <strong>Email:</strong> {submission.studentEmail}
                </div>
              )}
              <div>
                <strong>Submitted:</strong> {new Date(submission.submittedAt).toLocaleString()}
              </div>
              <div>
                <strong>Status:</strong> 
                <span style={{
                  marginLeft: '0.5rem',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  background: submission.status === 'evaluated' ? '#d1fae5' : '#fef3c7',
                  color: submission.status === 'evaluated' ? '#065f46' : '#92400e'
                }}>
                  {submission.status}
                </span>
              </div>
              {submission.timeSpent > 0 && (
                <div>
                  <strong>Time Spent:</strong> {submission.timeSpent} minutes
                </div>
              )}
            </div>

            {/* Assignment Info */}
            {submission.assignmentId && (
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'white', borderRadius: '8px' }}>
                <h4>Assignment: {submission.assignmentId.title}</h4>
                <p style={{ color: '#64748b', marginTop: '0.5rem' }}>
                  {submission.assignmentId.description}
                </p>
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.875rem' }}>
                    {submission.assignmentId.subject}
                  </span>
                  <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.875rem' }}>
                    {submission.assignmentId.difficulty}
                  </span>
                  <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.875rem' }}>
                    {submission.assignmentId.type}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Submitted Content */}
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>
              <FileText size={24} />
              Submitted Content
            </h3>
            
            {submission.content.text && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4>Text Submission:</h4>
                <div style={{ 
                  background: '#f8fafc', 
                  padding: '1rem', 
                  borderRadius: '8px',
                  marginTop: '0.5rem',
                  whiteSpace: 'pre-wrap'
                }}>
                  {submission.content.text}
                </div>
              </div>
            )}

            {submission.content.code && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4>
                  <Code size={18} />
                  Code Submission {submission.content.language && `(${submission.content.language})`}:
                </h4>
                <div style={{ 
                  background: '#1a202c', 
                  color: '#e2e8f0',
                  padding: '1rem', 
                  borderRadius: '8px',
                  marginTop: '0.5rem',
                  fontFamily: 'Monaco, Consolas, "Courier New", monospace',
                  fontSize: '14px',
                  overflowX: 'auto'
                }}>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {submission.content.code}
                  </pre>
                </div>
              </div>
            )}

            {submission.attachments && submission.attachments.length > 0 && (
              <div>
                <h4>Attachments:</h4>
                <ul style={{ marginTop: '0.5rem' }}>
                  {submission.attachments.map((attachment, index) => (
                    <li key={index} style={{ marginBottom: '0.25rem' }}>
                      {attachment.originalName} ({(attachment.size / 1024 / 1024).toFixed(2)} MB)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Evaluation Results */}
          {submission.evaluation && (
            <div className="alert alert-success" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
                <Award size={24} />
                Evaluation Results
              </h3>

              {/* Score Display */}
              <div style={{ 
                textAlign: 'center', 
                marginBottom: '2rem',
                padding: '2rem',
                background: 'white',
                borderRadius: '12px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ 
                  fontSize: '4rem', 
                  fontWeight: 'bold', 
                  color: getScoreColor(submission.evaluation.score),
                  marginBottom: '0.5rem'
                }}>
                  {getScoreEmoji(submission.evaluation.score)} {submission.evaluation.score}
                </div>
                <div style={{ color: '#64748b', fontSize: '1.2rem' }}>out of 100 points</div>
              </div>

              {/* Overall Feedback */}
              <div style={{ 
                background: 'white', 
                padding: '1.5rem', 
                borderRadius: '8px',
                marginBottom: '1.5rem'
              }}>
                <h4 style={{ marginBottom: '1rem' }}>Overall Feedback:</h4>
                <p style={{ lineHeight: '1.6' }}>{submission.evaluation.feedback}</p>
              </div>

              {/* Criteria Scores */}
              {submission.evaluation.criteriaScores && submission.evaluation.criteriaScores.length > 0 && (
                <div style={{ 
                  background: 'white', 
                  padding: '1.5rem', 
                  borderRadius: '8px',
                  marginBottom: '1.5rem'
                }}>
                  <h4 style={{ marginBottom: '1rem' }}>Detailed Scores:</h4>
                  {submission.evaluation.criteriaScores.map((criteria, index) => (
                    <div key={index} style={{ 
                      marginBottom: '1rem',
                      padding: '1rem',
                      background: '#f8fafc',
                      borderRadius: '6px'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: '0.5rem'
                      }}>
                        <strong>{criteria.criteriaName}</strong>
                        <span style={{ 
                          color: getScoreColor(criteria.score),
                          fontWeight: 'bold'
                        }}>
                          {criteria.score} points
                        </span>
                      </div>
                      <p style={{ color: '#64748b', margin: 0 }}>{criteria.feedback}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Strengths */}
              {submission.evaluation.strengths && submission.evaluation.strengths.length > 0 && (
                <div style={{ 
                  background: 'white', 
                  padding: '1.5rem', 
                  borderRadius: '8px',
                  marginBottom: '1.5rem'
                }}>
                  <h4 style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    marginBottom: '1rem',
                    color: '#10b981'
                  }}>
                    <TrendingUp size={20} />
                    Strengths:
                  </h4>
                  <ul style={{ paddingLeft: '1.5rem' }}>
                    {submission.evaluation.strengths.map((strength, index) => (
                      <li key={index} style={{ marginBottom: '0.5rem', lineHeight: '1.5' }}>
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Areas for Improvement */}
              {submission.evaluation.improvements && submission.evaluation.improvements.length > 0 && (
                <div style={{ 
                  background: 'white', 
                  padding: '1.5rem', 
                  borderRadius: '8px'
                }}>
                  <h4 style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    marginBottom: '1rem',
                    color: '#f59e0b'
                  }}>
                    <AlertCircle size={20} />
                    Areas for Improvement:
                  </h4>
                  <ul style={{ paddingLeft: '1.5rem' }}>
                    {submission.evaluation.improvements.map((improvement, index) => (
                      <li key={index} style={{ marginBottom: '0.5rem', lineHeight: '1.5' }}>
                        {improvement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Evaluation Metadata */}
              <div style={{ 
                marginTop: '2rem',
                padding: '1rem',
                background: 'rgba(255, 255, 255, 0.7)',
                borderRadius: '8px',
                fontSize: '0.9rem',
                color: '#64748b'
              }}>
                <div><strong>Evaluated by:</strong> {submission.evaluation.evaluatedBy}</div>
                <div><strong>Evaluated at:</strong> {new Date(submission.evaluation.evaluatedAt).toLocaleString()}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
