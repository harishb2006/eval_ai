import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bot, BookOpen, Upload, CheckCircle, List, BarChart3 } from 'lucide-react';

export const Navigation = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <Bot size={32} />
          Eval AI
        </Link>
        <ul className="nav-links">
          <li>
            <Link to="/" className={isActive('/')}>
              <BarChart3 size={18} />
              Home
            </Link>
          </li>
          <li>
            <Link to="/generate" className={isActive('/generate')}>
              <BookOpen size={18} />
              Generate
            </Link>
          </li>
          <li>
            <Link to="/submit" className={isActive('/submit')}>
              <Upload size={18} />
              Submit
            </Link>
          </li>
          <li>
            <Link to="/evaluate" className={isActive('/evaluate')}>
              <CheckCircle size={18} />
              Evaluate
            </Link>
          </li>
          <li>
            <Link to="/assignments" className={isActive('/assignments')}>
              <List size={18} />
              Assignments
            </Link>
          </li>
          <li>
            <Link to="/submissions" className={isActive('/submissions')}>
              <List size={18} />
              Submissions
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};
