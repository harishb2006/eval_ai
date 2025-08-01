import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { GenerateAssignment } from './pages/GenerateAssignment';
import { SubmitAssignment } from './pages/SubmitAssignment';
import { EvaluateSubmission } from './pages/EvaluateSubmission';
import { Home } from './pages/Home';
import { AssignmentList } from './pages/AssignmentList';
import { SubmissionList } from './pages/SubmissionList';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/generate" element={<GenerateAssignment />} />
            <Route path="/submit" element={<SubmitAssignment />} />
            <Route path="/evaluate" element={<EvaluateSubmission />} />
            <Route path="/assignments" element={<AssignmentList />} />
            <Route path="/submissions" element={<SubmissionList />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
