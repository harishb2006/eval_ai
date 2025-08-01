import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentAPI } from '../services/api';
import { List, Search, Filter, BookOpen, Clock, User, ChevronRight } from 'lucide-react';

export const AssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    subject: '',
    difficulty: '',
    type: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  });

  const subjects = [
    'Programming', 'Mathematics', 'Science', 'Literature', 
    'History', 'Business', 'Design', 'Other'
  ];
  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
  const types = [
    'Code', 'Essay', 'Multiple Choice', 'Problem Solving', 'Creative', 'Analysis'
  ];

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        const params = {
          page: pagination.currentPage,
          limit: pagination.itemsPerPage,
          ...Object.fromEntries(
            Object.entries(filters).filter(([, value]) => value !== '')
          )
        };

        const response = await assignmentAPI.getAllAssignments(params);
        setAssignments(response.data.assignments);
        setPagination(response.data.pagination);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [filters, pagination.currentPage, pagination.itemsPerPage]);

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPagination(prev => ({
      ...prev,
      currentPage: 1
    }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({
      ...prev,
      currentPage: page
    }));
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

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">
          <List size={32} />
          All Assignments
        </h1>
        <p className="card-description">
          Browse and manage generated assignments
        </p>
      </div>

      {/* Filters */}
      <div style={{ 
        background: '#f8fafc', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Filter size={20} />
          <h3>Filters</h3>
        </div>
        
        <div className="form-grid">
          <div className="form-group" style={{ marginBottom: '0' }}>
            <label className="form-label">
              <Search size={16} />
              Search
            </label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="form-input"
              placeholder="Search assignments..."
            />
          </div>

          <div className="form-group" style={{ marginBottom: '0' }}>
            <label className="form-label">Subject</label>
            <select
              value={filters.subject}
              onChange={(e) => handleFilterChange('subject', e.target.value)}
              className="form-select"
            >
              <option value="">All Subjects</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '0' }}>
            <label className="form-label">Difficulty</label>
            <select
              value={filters.difficulty}
              onChange={(e) => handleFilterChange('difficulty', e.target.value)}
              className="form-select"
            >
              <option value="">All Difficulties</option>
              {difficulties.map(difficulty => (
                <option key={difficulty} value={difficulty}>{difficulty}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '0' }}>
            <label className="form-label">Type</label>
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="form-select"
            >
              <option value="">All Types</option>
              {types.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <h3>❌ Error</h3>
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading" style={{ width: '40px', height: '40px' }}></div>
          <p style={{ marginTop: '1rem', color: '#64748b' }}>Loading assignments...</p>
        </div>
      ) : (
        <>
          {/* Results Summary */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '1.5rem',
            padding: '1rem',
            background: '#f8fafc',
            borderRadius: '8px'
          }}>
            <span style={{ color: '#64748b' }}>
              Showing {assignments.length} of {pagination.totalItems} assignments
            </span>
            <Link to="/generate" className="btn btn-primary">
              <BookOpen size={16} />
              Generate New Assignment
            </Link>
          </div>

          {/* Assignment List */}
          {assignments.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '3rem',
              color: '#64748b'
            }}>
              <BookOpen size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <h3>No assignments found</h3>
              <p>Try adjusting your filters or generate a new assignment.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {assignments.map(assignment => (
                <div
                  key={assignment._id}
                  style={{
                    background: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '1.5rem',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    marginBottom: '1rem'
                  }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ 
                        marginBottom: '0.5rem',
                        color: '#1a202c',
                        fontSize: '1.25rem'
                      }}>
                        {assignment.title}
                      </h3>
                      <p style={{ 
                        color: '#64748b',
                        lineHeight: '1.5',
                        marginBottom: '1rem'
                      }}>
                        {assignment.description.length > 200 
                          ? assignment.description.substring(0, 200) + '...'
                          : assignment.description
                        }
                      </p>
                    </div>
                    <ChevronRight size={20} style={{ color: '#9ca3af', marginLeft: '1rem' }} />
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    gap: '1rem', 
                    flexWrap: 'wrap',
                    marginBottom: '1rem'
                  }}>
                    <span style={{
                      background: '#e0e7ff',
                      color: '#3730a3',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.875rem'
                    }}>
                      {assignment.subject}
                    </span>
                    <span style={{
                      background: '#ecfdf5',
                      color: '#065f46',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.875rem'
                    }}>
                      {assignment.difficulty}
                    </span>
                    <span style={{
                      background: '#fef3c7',
                      color: '#92400e',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.875rem'
                    }}>
                      {assignment.type}
                    </span>
                    {assignment.codeLanguage && (
                      <span style={{
                        background: '#f3e8ff',
                        color: '#6b46c1',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '0.875rem'
                      }}>
                        {assignment.codeLanguage}
                      </span>
                    )}
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    color: '#64748b',
                    fontSize: '0.875rem'
                  }}>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={14} />
                        {assignment.timeLimit} min
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <User size={14} />
                        {assignment.createdBy}
                      </span>
                    </div>
                    <span>
                      {formatDate(assignment.createdAt)}
                    </span>
                  </div>

                  <div style={{ 
                    marginTop: '1rem',
                    padding: '1rem',
                    background: '#f8fafc',
                    borderRadius: '6px',
                    fontSize: '0.875rem'
                  }}>
                    <strong>Assignment ID:</strong> {assignment._id}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '2rem'
            }}>
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                Previous
              </button>
              
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`btn ${page === pagination.currentPage ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.5rem 1rem' }}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
