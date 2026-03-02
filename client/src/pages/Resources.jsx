import React from 'react';
import { FiMapPin, FiPhone, FiNavigation } from 'react-icons/fi';
import './Resources.css';

const Resources = () => {
  const resources = [
    {
      type: 'Hospital',
      name: 'Akshar Laser and Laparoscopy Hospital',
      distance: '2.5 km',
      phone: '+1 234 567 8900',
      link: 'https://www.google.co.in/maps/place/Akshar+Laser+and+Laparoscopy+Hospital/@31.3158154,75.5510702,13z/data=!4m9!1m2!2m1!1shospital!3m5!1s0x391a5b1a575d9133:0x7d7e368e4f51abf8!8m2!3d31.2958133!4d75.5878303!16s%2Fg%2F11vcn082gm?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D'
    },
    { type: 'Shelter', name: 'Uni Health Center', distance: '1.8 km', phone: '+1 234 567 8901' },
    { type: 'Police', name: 'Police Station Central', distance: '3.2 km', phone: '+1 234 567 8902' },
    { type: 'Fire', name: 'Fire Department Main', distance: '2.1 km', phone: '+1 234 567 8903' }
  ];

  return (
    <div className="resources-page">
      <div className="page-header">
        <div className="container">
          <h1>Nearby Emergency Resources</h1>
          <p>Find emergency services near your location</p>
        </div>
      </div>

      <div className="container">
        <div className="resources-grid">
          {resources.map((resource, index) => (
            <div key={index} className="resource-card">
              <div className="resource-type">{resource.type}</div>
              <h3>{resource.name}</h3>
              <div className="resource-info">
                <span><FiMapPin /> {resource.distance}</span>
                <span><FiPhone /> {resource.phone}</span>
              </div>
              {resource.link ? (
                <a
                  href={resource.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <FiNavigation /> Get Directions
                </a>
              ) : (
                <button className="btn btn-primary">
                  <FiNavigation /> Get Directions
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Resources;


