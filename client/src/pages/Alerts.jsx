import React, { useState, useEffect } from 'react';
import { FiAlertCircle, FiBell, FiMapPin, FiClock } from 'react-icons/fi';
import axios from 'axios';
import io from 'socket.io-client';
import './Alerts.css';

const API_URL = 'http://localhost:5001/api';
const SOCKET_URL = 'http://localhost:5001';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();

    const socket = io(SOCKET_URL);
    socket.on('new_alert', (newAlert) => {
      setAlerts(prev => [newAlert, ...prev]);
    });

    socket.on('delete_alert', (deletedAlertId) => {
      setAlerts(prev => prev.filter(alert => alert._id !== deletedAlertId));
    });

    return () => socket.disconnect();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await axios.get(`${API_URL}/alerts`);
      setAlerts(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching alerts:', err);
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'var(--red)';
      case 'medium':
        return 'var(--orange)';
      case 'low':
        return 'var(--yellow)';
      default:
        return 'var(--text-light)';
    }
  };

  const formatTime = (date) => {
    const hours = Math.floor((Date.now() - date) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours === 1) return '1 hour ago';
    return `${hours} hours ago`;
  };

  return (
    <div className="alerts-page">
      <div className="page-header">
        <div className="container">
          <h1>Emergency Alerts</h1>
          <p>Stay informed about active emergencies and warnings</p>
        </div>
      </div>

      <div className="container">
        <div className="alerts-list">
          {alerts.map((alert) => (
            <div
              key={alert._id}
              className={`alert-card ${alert.severity} active`}
              style={{ borderLeftColor: getSeverityColor(alert.severity) }}
            >
              <div className="alert-header">
                <div className="alert-type">
                  <FiAlertCircle className="alert-icon" />
                  <h3>{alert.type}</h3>
                </div>
                <span
                  className="severity-badge"
                  style={{ backgroundColor: getSeverityColor(alert.severity) }}
                >
                  {alert.severity.toUpperCase()}
                </span>
              </div>
              <div className="alert-body">
                <p className="alert-message">{alert.description || alert.title}</p>
                <div className="alert-meta">
                  <span className="meta-item">
                    <FiMapPin /> {alert.location}
                  </span>
                  <span className="meta-item">
                    <FiClock /> {formatTime(new Date(alert.date))}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="alert-settings">
          <h2>Alert Preferences</h2>
          <div className="settings-card">
            <label className="setting-item">
              <input type="checkbox" defaultChecked />
              <span>Email notifications</span>
            </label>
            <label className="setting-item">
              <input type="checkbox" defaultChecked />
              <span>SMS notifications</span>
            </label>
            <label className="setting-item">
              <input type="checkbox" defaultChecked />
              <span>In-app notifications</span>
            </label>
            <label className="setting-item">
              <input type="checkbox" />
              <span>High severity alerts only</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Alerts;


