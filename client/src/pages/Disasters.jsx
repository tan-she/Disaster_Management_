import React from 'react';
import { Link } from 'react-router-dom';
import './Disasters.css';

const Disasters = () => {
  const disasters = [
    {
      type: 'earthquake',
      name: 'Earthquake',
      icon: '🌍',
      description: 'Learn about earthquake preparedness, safety measures, and response procedures.',
      color: '#E63946'
    },
    {
      type: 'flood',
      name: 'Flood',
      icon: '🌊',
      description: 'Understand flood risks, evacuation procedures, and safety guidelines.',
      color: '#0093D5'
    },
    {
      type: 'cyclone',
      name: 'Cyclone',
      icon: '🌀',
      description: 'Prepare for cyclones with proper safety measures and evacuation plans.',
      color: '#2A9D8F'
    },
    {
      type: 'fire',
      name: 'Fire',
      icon: '🔥',
      description: 'Fire safety tips, prevention methods, and emergency response procedures.',
      color: '#F77F00'
    },
    {
      type: 'pandemic',
      name: 'Pandemic',
      icon: '🦠',
      description: 'Health guidelines, prevention measures, and public health protocols.',
      color: '#6C757D'
    }
  ];

  return (
    <div className="disasters-page">
      <div className="page-header">
        <div className="container">
          <h1>Disaster Information & Preparedness</h1>
          <p>Comprehensive guides for different types of disasters</p>
        </div>
      </div>

      <div className="container">
        <div className="disasters-grid">
          {disasters.map((disaster) => (
            <Link 
              key={disaster.type} 
              to={`/disasters/${disaster.type}`}
              className="disaster-card"
              style={{ '--disaster-color': disaster.color }}
            >
              <div className="disaster-icon">{disaster.icon}</div>
              <h2>{disaster.name}</h2>
              <p>{disaster.description}</p>
              <span className="learn-more">Learn More →</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Disasters;


