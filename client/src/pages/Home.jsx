import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { submissionAPI } from '../services/api';
import { 
  BookOpen, 
  Upload, 
  CheckCircle, 
  TrendingUp, 
  Users, 
  Clock,
  Award,
  Brain
} from 'lucide-react';

export const Home = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      const response = await submissionAPI.getStatistics();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <Brain size={48} />,
      title: 'AI-Powered Generation',
      description: 'Generate customized assignments using advanced AI that adapts to your subject and difficulty requirements.',
      link: '/generate',
      color: '#4f46e5'
    },
    {
      icon: <Upload size={48} />,
      title: 'Easy Submission',
      description: 'Submit assignments with text, code, and file attachments. Support for images and documents.',
      link: '/submit',
      color: '#059669'
    },
    {
      icon: <CheckCircle size={48} />,
      title: 'Instant Evaluation',
      description: 'Get detailed AI feedback with scores, strengths, and improvement suggestions in seconds.',
      link: '/evaluate',
      color: '#dc2626'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="card">
        <div className="card-header" style={{ textAlign: 'center' }}>
          <h1 className="card-title" style={{ fontSize: '3rem', marginBottom: '1rem' }}>
            🤖 Welcome to Eval AI
          </h1>
          <p className="card-description" style={{ fontSize: '1.3rem', maxWidth: '600px', margin: '0 auto' }}>
            The intelligent assignment generator and evaluator that helps educators create engaging content 
            and provides instant, detailed feedback to students.
          </p>
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '2rem' }}>
          <Link to="/generate" className="btn btn-primary" style={{ padding: '1rem', textAlign: 'center' }}>
            <BookOpen size={24} />
            Generate Assignment
          </Link>
          <Link to="/submit" className="btn btn-secondary" style={{ padding: '1rem', textAlign: 'center' }}>
            <Upload size={24} />
            Submit Work
          </Link>
          <Link to="/evaluate" className="btn btn-secondary" style={{ padding: '1rem', textAlign: 'center' }}>
            <CheckCircle size={24} />
            Evaluate Submission
          </Link>
        </div>
      </div>

      {/* Statistics */}
      {!loading && stats && (
        <div className="card">
          <h2 className="card-title">Platform Statistics</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' }}>
              <Users size={32} style={{ color: '#4f46e5', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#4f46e5' }}>
                {stats.totalSubmissions}
              </div>
              <div style={{ color: '#64748b' }}>Total Submissions</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' }}>
              <CheckCircle size={32} style={{ color: '#059669', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#059669' }}>
                {stats.evaluatedSubmissions}
              </div>
              <div style={{ color: '#64748b' }}>Evaluated</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' }}>
              <Clock size={32} style={{ color: '#f59e0b', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {stats.pendingSubmissions}
              </div>
              <div style={{ color: '#64748b' }}>Pending</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' }}>
              <Award size={32} style={{ color: '#8b5cf6', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                {stats.averageScore}%
              </div>
              <div style={{ color: '#64748b' }}>Average Score</div>
            </div>
          </div>
        </div>
      )}

      {/* Features */}
      <div className="card">
        <h2 className="card-title">Key Features</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {features.map((feature, index) => (
            <div key={index} style={{ 
              padding: '2rem', 
              background: '#f8fafc', 
              borderRadius: '12px',
              textAlign: 'center',
              transition: 'transform 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            onClick={() => window.location.href = feature.link}
            >
              <div style={{ color: feature.color, marginBottom: '1rem' }}>
                {feature.icon}
              </div>
              <h3 style={{ marginBottom: '1rem', color: '#1a202c' }}>{feature.title}</h3>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>{feature.description}</p>
              <Link 
                to={feature.link} 
                className="btn btn-primary" 
                style={{ marginTop: '1rem', background: feature.color }}
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="card">
        <h2 className="card-title">How It Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: '#4f46e5', 
              color: 'white', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              margin: '0 auto 1rem'
            }}>
              1
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Generate</h3>
            <p style={{ color: '#64748b' }}>Create assignments using AI based on your requirements</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: '#059669', 
              color: 'white', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              margin: '0 auto 1rem'
            }}>
              2
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Submit</h3>
            <p style={{ color: '#64748b' }}>Students submit their work with text, code, and files</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: '#dc2626', 
              color: 'white', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              margin: '0 auto 1rem'
            }}>
              3
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Evaluate</h3>
            <p style={{ color: '#64748b' }}>Get instant AI-powered feedback and detailed analysis</p>
          </div>
        </div>
      </div>
    </div>
  );
};
