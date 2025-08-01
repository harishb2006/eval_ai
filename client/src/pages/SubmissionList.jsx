import React, { useState } from 'react';
import { submissionAPI } from '../services/api';
import { List, Search, CheckCircle, Clock, User, Mail, Calendar } from 'lucide-react';

export const SubmissionList = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchType, setSearchType] = useState('assignment');
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchValue.trim()) {
      setError('Please enter a search value');
      return;
    }

    setLoading(true);
    setError('');
    setSubmissions([]);

    try {
      let response;
      if (searchType === 'assignment') {
        response = await submissionAPI.getSubmissionsByAssignment(searchValue);
      } else {
        response = await submissionAPI.getSubmissionsByStudent(searchValue);
      }
      setSubmissions(response.data.submissions);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'evaluated':
        return { bg: '#d1fae5', color: '#065f46' };
      case 'evaluating':
        return { bg: '#e0e7ff', color: '#3730a3' };
      case 'submitted':
        return { bg: '#fef3c7', color: '#92400e' };
      default:
        return { bg: '#f3f4f6', color: '#374151' };
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#10b981';
    if (score >= 80) return '#f59e0b';
    if (score >= 70) return '#ef4444';
    return '#6b7280';
  };

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">
          <List size={32} />
          Submissions
        </h1>
        <p className="card-description">
          Search and view submissions by assignment or student
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} style={{ marginBottom: '2rem' }}>
        <div style={{ 
          background: '#f8fafc', 
          padding: '1.5rem', 
          borderRadius: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Search size={20} />
            <h3>Search Submissions</h3>
          </div>
          
          <div className="form-grid">
            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Search Type</label>
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="form-select"
              >
                <option value="assignment">By Assignment ID</option>
                <option value="student">By Student Email</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">
                {searchType === 'assignment' ? 'Assignment ID' : 'Student Email'}
              </label>
              <input
                type={searchType === 'assignment' ? 'text' : 'email'}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="form-input"
                placeholder={
                  searchType === 'assignment' 
                    ? 'Enter assignment ID...' 
                    : 'Enter student email...'
                }
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading && <div className="loading" style={{ width: '16px', height: '16px' }}></div>}
            {loading ? 'Searching...' : 'Search Submissions'}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-error">
          <h3>❌ Error</h3>
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading" style={{ width: '40px', height: '40px' }}></div>
          <p style={{ marginTop: '1rem', color: '#64748b' }}>Searching submissions...</p>
        </div>
      ) : (
        <>
          {submissions.length === 0 && searchValue && !error && (
            <div style={{ 
              textAlign: 'center', 
              padding: '3rem',
              color: '#64748b'
            }}>
              <List size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <h3>No submissions found</h3>
              <p>
                {searchType === 'assignment' 
                  ? 'No submissions found for this assignment ID.' 
                  : 'No submissions found for this student email.'
                }
              </p>
            </div>
          )}

          {submissions.length > 0 && (
            <>
              <div style={{ 
                marginBottom: '1.5rem',
                padding: '1rem',
                background: '#f8fafc',
                borderRadius: '8px',
                color: '#64748b'
              }}>
                Found {submissions.length} submission{submissions.length !== 1 ? 's' : ''}
                {searchType === 'assignment' 
                  ? ` for assignment: ${searchValue}`
                  : ` by student: ${searchValue}`
                }
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {submissions.map(submission => {
                  const statusStyle = getStatusColor(submission.status);
                  
                  return (
                    <div
                      key={submission._id}
                      style={{
                        background: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '1.5rem',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {/* Header */}
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-start',
                        marginBottom: '1rem'
                      }}>
                        <div>
                          <h3 style={{ 
                            marginBottom: '0.5rem',
                            color: '#1a202c',
                            fontSize: '1.25rem'
                          }}>
                            Submission by {submission.studentName}
                          </h3>
                          {submission.assignmentId && (
                            <p style={{ color: '#64748b', marginBottom: '0.5rem' }}>
                              <strong>Assignment:</strong> {submission.assignmentId.title}
                            </p>
                          )}
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          {submission.evaluation?.score && (
                            <div style={{
                              background: 'white',
                              border: `2px solid ${getScoreColor(submission.evaluation.score)}`,
                              borderRadius: '50%',
                              width: '60px',
                              height: '60px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              color: getScoreColor(submission.evaluation.score)
                            }}>
                              {submission.evaluation.score}
                            </div>
                          )}
                          
                          <span style={{
                            background: statusStyle.bg,
                            color: statusStyle.color,
                            padding: '0.5rem 1rem',
                            borderRadius: '20px',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            textTransform: 'capitalize'
                          }}>
                            {submission.status}
                          </span>
                        </div>
                      </div>

                      {/* Content Preview */}
                      <div style={{ marginBottom: '1rem' }}>
                        {submission.content.text && (
                          <div style={{ marginBottom: '0.5rem' }}>
                            <strong>Text:</strong> {
                              submission.content.text.length > 100 
                                ? submission.content.text.substring(0, 100) + '...'
                                : submission.content.text
                            }
                          </div>
                        )}
                        {submission.content.code && (
                          <div style={{ marginBottom: '0.5rem' }}>
                            <strong>Code ({submission.content.language || 'Unknown'}):</strong>
                            <div style={{
                              background: '#f3f4f6',
                              padding: '0.5rem',
                              borderRadius: '4px',
                              fontFamily: 'monospace',
                              fontSize: '0.875rem',
                              marginTop: '0.25rem'
                            }}>
                              {submission.content.code.length > 150 
                                ? submission.content.code.substring(0, 150) + '...'
                                : submission.content.code
                              }
                            </div>
                          </div>
                        )}
                        {submission.attachments && submission.attachments.length > 0 && (
                          <div>
                            <strong>Attachments:</strong> {submission.attachments.length} file(s)
                          </div>
                        )}
                      </div>

                      {/* Evaluation Summary */}
                      {submission.evaluation && (
                        <div style={{
                          background: '#f0f9ff',
                          padding: '1rem',
                          borderRadius: '6px',
                          marginBottom: '1rem'
                        }}>
                          <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <CheckCircle size={16} />
                            Evaluation Summary
                          </h4>
                          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                            {submission.evaluation.feedback.length > 200 
                              ? submission.evaluation.feedback.substring(0, 200) + '...'
                              : submission.evaluation.feedback
                            }
                          </p>
                          {submission.evaluation.strengths && submission.evaluation.strengths.length > 0 && (
                            <div style={{ fontSize: '0.875rem' }}>
                              <strong style={{ color: '#10b981' }}>Strengths:</strong> {submission.evaluation.strengths[0]}
                              {submission.evaluation.strengths.length > 1 && ` and ${submission.evaluation.strengths.length - 1} more...`}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Meta Information */}
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        color: '#64748b',
                        fontSize: '0.875rem'
                      }}>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <User size={14} />
                            {submission.studentName}
                          </span>
                          {submission.studentEmail && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Mail size={14} />
                              {submission.studentEmail}
                            </span>
                          )}
                          {submission.timeSpent > 0 && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Clock size={14} />
                              {submission.timeSpent} min
                            </span>
                          )}
                        </div>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Calendar size={14} />
                          {formatDate(submission.submittedAt)}
                        </span>
                      </div>

                      {/* Actions */}
                      <div style={{ 
                        marginTop: '1rem',
                        padding: '1rem',
                        background: '#f8fafc',
                        borderRadius: '6px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
                          <strong>Submission ID:</strong> {submission._id}
                        </span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => window.location.href = `/evaluate?id=${submission._id}`}
                            className="btn btn-primary"
                            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                          >
                            {submission.status === 'evaluated' ? 'View Evaluation' : 'Evaluate'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};
