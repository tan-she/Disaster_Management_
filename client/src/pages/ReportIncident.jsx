import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCamera, FiMapPin, FiAlertTriangle, FiCheck } from 'react-icons/fi';
import axios from 'axios';
import './ReportIncident.css';

const API_URL = 'http://localhost:5001/api';

const ReportIncident = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    type: 'Fire',
    severity: 'Medium',
    location: '',
    description: '',
    image: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const incidentTypes = ['Fire', 'Flood', 'Earthquake', 'Cyclone', 'Accident', 'Medical', 'Other'];
  const severityLevels = ['Low', 'Medium', 'High', 'Critical'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const config = {
        headers: { 'x-auth-token': token }
      };

      await axios.post(`${API_URL}/incidents`, formData, config);
      setSubmitted(true);
    } catch (err) {
      console.error('Error reporting incident:', err);
      setError('Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="report-page success">
        <div className="success-container">
          <div className="success-icon">
            <FiCheck />
          </div>
          <h2>Incident Reported Successfully</h2>
          <p>Thank you for your alertness. Authorities have been notified and will verify the incident shortly.</p>
          <div className="success-actions">
            <button className="btn-primary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
            <button className="btn-secondary" onClick={() => {
              setSubmitted(false);
              setFormData({ type: 'Fire', severity: 'Medium', location: '', description: '', image: '' });
            }}>Report Another</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="report-page">
      <div className="page-header">
        <div className="container">
          <h1>Report an Incident</h1>
          <p>Help us respond faster by providing accurate information about emergencies in your area.</p>
        </div>
      </div>

      <div className="container">
        <div className="report-form-container">
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} className="report-form">
            <div className="form-section">
              <h3>Incident Details</h3>

              <div className="form-group">
                <label>Incident Type</label>
                <div className="type-grid">
                  {incidentTypes.map(type => (
                    <button
                      key={type}
                      type="button"
                      className={`type-btn ${formData.type === type ? 'active' : ''}`}
                      onClick={() => setFormData({ ...formData, type })}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Severity Level</label>
                  <select
                    name="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    className={`severity-select ${formData.severity.toLowerCase()}`}
                  >
                    {severityLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label><FiMapPin /> Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter precise location (Address, Landmark, or Coordinates)"
                  required
                />
                <button type="button" className="btn-location-detect" onClick={() => alert('Geolocation feature coming soon')}>
                  Detect Current Location
                </button>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe what happened, current situation, and immediate needs..."
                  rows="4"
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label><FiCamera /> Evidence (Optional)</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="Paste image URL here"
                />
                <p className="hint">Upload functionality coming soon. For now, please provide a valid image link if available.</p>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>Cancel</button>
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Submitting...' : <><FiAlertTriangle /> Submit Report</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReportIncident;
