import React from 'react';
import { Link } from 'react-router-dom';
import { FiUser, FiCheckCircle, FiAward, FiAlertCircle } from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div className="container">
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your disaster preparedness overview</p>
        </div>
      </div>

      <div className="container">
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <FiCheckCircle className="card-icon" />
            <h3>Checklist Progress</h3>
            <p className="card-value">65%</p>
            <Link to="/checklist" className="card-link">View Checklist →</Link>
          </div>

          <div className="dashboard-card">
            <FiAward className="card-icon" />
            <h3>Quiz Score</h3>
            <p className="card-value">85%</p>
            <Link to="/quiz" className="card-link">Take Quiz →</Link>
          </div>

          <div className="dashboard-card">
            <FiAlertCircle className="card-icon" />
            <h3>Active Alerts</h3>
            <p className="card-value">3</p>
            <Link to="/alerts" className="card-link">View Alerts →</Link>
          </div>

          <div className="dashboard-card">
            <FiUser className="card-icon" />
            <h3>Profile</h3>
            <p className="card-value">Complete</p>
            <Link to="/profile" className="card-link">Edit Profile →</Link>
          </div>
        </div>

        <div className="dashboard-sections">
          <section className="dashboard-section">
            <h2>Quick Actions</h2>
            <div className="action-buttons">
              <Link to="/checklist" className="btn btn-primary">Update Checklist</Link>
              <Link to="/quiz" className="btn btn-secondary">Take Quiz</Link>
              <Link to="/report" className="btn btn-secondary">Report Incident</Link>
              <Link to="/volunteers" className="btn btn-secondary">Volunteer</Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
