import React, { useState, useEffect } from 'react';
import { FiUsers, FiHeart, FiAlertTriangle } from 'react-icons/fi';
import './LiveStats.css';

const LiveStats = () => {
  const [stats, setStats] = useState({
    saved: 125847,
    affected: 34291,
    volunteers: 8456,
    alerts: 23
  });

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        saved: prev.saved + Math.floor(Math.random() * 5),
        affected: prev.affected + Math.floor(Math.random() * 2),
        volunteers: prev.volunteers + Math.floor(Math.random() * 3),
        alerts: prev.alerts
      }));
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num) => {
    return num.toLocaleString();
  };

  return (
    <div className="live-stats">
      <div className="stats-header">
        <h2>Live Statistics</h2>
        <span className="live-indicator">
          <span className="pulse"></span>
          LIVE
        </span>
      </div>
      <div className="stats-grid">
        <div className="stat-item saved">
          <div className="stat-icon">
            <FiHeart />
          </div>
          <div className="stat-content">
            <div className="stat-number">{formatNumber(stats.saved)}</div>
            <div className="stat-label">People Saved</div>
            <div className="stat-description">Through our disaster management efforts</div>
          </div>
        </div>
        <div className="stat-item affected">
          <div className="stat-icon">
            <FiUsers />
          </div>
          <div className="stat-content">
            <div className="stat-number">{formatNumber(stats.affected)}</div>
            <div className="stat-label">Currently Affected</div>
            <div className="stat-description">Receiving assistance</div>
          </div>
        </div>
        <div className="stat-item volunteers">
          <div className="stat-icon">
            <FiUsers />
          </div>
          <div className="stat-content">
            <div className="stat-number">{formatNumber(stats.volunteers)}</div>
            <div className="stat-label">Active Volunteers</div>
            <div className="stat-description">Helping communities</div>
          </div>
        </div>
        <div className="stat-item alerts">
          <div className="stat-icon">
            <FiAlertTriangle />
          </div>
          <div className="stat-content">
            <div className="stat-number">{stats.alerts}</div>
            <div className="stat-label">Active Alerts</div>
            <div className="stat-description">Emergency situations</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveStats;





