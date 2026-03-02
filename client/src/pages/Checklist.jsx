import React, { useState, useEffect } from 'react';
import { FiCheck, FiMapPin, FiAlertCircle } from 'react-icons/fi';
import './Checklist.css';

const Checklist = () => {
  const [location, setLocation] = useState('');
  const [disasterType, setDisasterType] = useState('earthquake');
  const [checklist, setChecklist] = useState({});

  const checklistItems = {
    earthquake: [
      { id: 'eq1', item: 'Emergency kit with first aid supplies', category: 'Emergency Kit' },
      { id: 'eq2', item: '3-day supply of non-perishable food', category: 'Food & Water' },
      { id: 'eq3', item: '1 gallon of water per person per day', category: 'Food & Water' },
      { id: 'eq4', item: 'Important documents (ID, insurance, etc.)', category: 'Documents' },
      { id: 'eq5', item: 'Flashlight with extra batteries', category: 'Emergency Kit' },
      { id: 'eq6', item: 'Whistle to signal for help', category: 'Emergency Kit' },
      { id: 'eq7', item: 'Cash in small denominations', category: 'Documents' },
      { id: 'eq8', item: 'Medications and prescriptions', category: 'Medical' }
    ],
    flood: [
      { id: 'fl1', item: 'Emergency kit with waterproof container', category: 'Emergency Kit' },
      { id: 'fl2', item: '3-day supply of food and water', category: 'Food & Water' },
      { id: 'fl3', item: 'Important documents in waterproof bag', category: 'Documents' },
      { id: 'fl4', item: 'Battery-powered radio', category: 'Emergency Kit' },
      { id: 'fl5', item: 'Life jackets or flotation devices', category: 'Safety' },
      { id: 'fl6', item: 'Evacuation route map', category: 'Documents' },
      { id: 'fl7', item: 'Contact list of family and friends', category: 'Documents' },
      { id: 'fl8', item: 'Charged mobile phone and power bank', category: 'Emergency Kit' }
    ],
    cyclone: [
      { id: 'cy1', item: 'Emergency kit with supplies', category: 'Emergency Kit' },
      { id: 'cy2', item: '7-day supply of food and water', category: 'Food & Water' },
      { id: 'cy3', item: 'Important documents secured', category: 'Documents' },
      { id: 'cy4', item: 'Battery-powered radio and flashlight', category: 'Emergency Kit' },
      { id: 'cy5', item: 'Plywood or shutters for windows', category: 'Safety' },
      { id: 'cy6', item: 'Evacuation plan and route', category: 'Documents' },
      { id: 'cy7', item: 'Emergency contact information', category: 'Documents' },
      { id: 'cy8', item: 'Charged devices and backup power', category: 'Emergency Kit' }
    ],
    fire: [
      { id: 'fi1', item: 'Working smoke detectors', category: 'Safety' },
      { id: 'fi2', item: 'Fire extinguisher', category: 'Safety' },
      { id: 'fi3', item: 'Emergency escape plan', category: 'Documents' },
      { id: 'fi4', item: 'Important documents in fireproof safe', category: 'Documents' },
      { id: 'fi5', item: 'Emergency contact list', category: 'Documents' },
      { id: 'fi6', item: 'First aid kit', category: 'Medical' },
      { id: 'fi7', item: 'Flashlight and batteries', category: 'Emergency Kit' },
      { id: 'fi8', item: 'Meeting point outside home', category: 'Documents' }
    ],
    pandemic: [
      { id: 'pa1', item: 'Face masks and hand sanitizer', category: 'Medical' },
      { id: 'pa2', item: '2-week supply of food and water', category: 'Food & Water' },
      { id: 'pa3', item: 'Prescription medications', category: 'Medical' },
      { id: 'pa4', item: 'Thermometer', category: 'Medical' },
      { id: 'pa5', item: 'Important medical documents', category: 'Documents' },
      { id: 'pa6', item: 'Emergency contact information', category: 'Documents' },
      { id: 'pa7', item: 'Cleaning supplies', category: 'Medical' },
      { id: 'pa8', item: 'Telemedicine access setup', category: 'Medical' }
    ]
  };

  useEffect(() => {
    const saved = localStorage.getItem(`checklist_${disasterType}`);
    if (saved) {
      setChecklist(JSON.parse(saved));
    } else {
      const initial = {};
      checklistItems[disasterType].forEach(item => {
        initial[item.id] = false;
      });
      setChecklist(initial);
    }
  }, [disasterType]);

  const toggleItem = (id) => {
    const updated = { ...checklist, [id]: !checklist[id] };
    setChecklist(updated);
    localStorage.setItem(`checklist_${disasterType}`, JSON.stringify(updated));
  };

  const getProgress = () => {
    const total = checklistItems[disasterType].length;
    const completed = Object.values(checklist).filter(Boolean).length;
    return Math.round((completed / total) * 100);
  };

  const groupedItems = checklistItems[disasterType].reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="checklist-page">
      <div className="page-header">
        <div className="container">
          <h1>Preparedness Checklist</h1>
          <p>Create your personalized emergency preparedness checklist</p>
        </div>
      </div>

      <div className="container">
        <div className="checklist-filters">
          <div className="filter-group">
            <label>
              <FiMapPin /> Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter your location"
            />
          </div>
          <div className="filter-group">
            <label>
              <FiAlertCircle /> Disaster Type
            </label>
            <select
              value={disasterType}
              onChange={(e) => setDisasterType(e.target.value)}
            >
              <option value="earthquake">Earthquake</option>
              <option value="flood">Flood</option>
              <option value="cyclone">Cyclone</option>
              <option value="fire">Fire</option>
              <option value="pandemic">Pandemic</option>
            </select>
          </div>
        </div>

        <div className="progress-section">
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${getProgress()}%` }}
              ></div>
            </div>
            <span className="progress-text">{getProgress()}% Complete</span>
          </div>
        </div>

        <div className="checklist-items">
          {Object.entries(groupedItems).map(([category, items]) => (
            <div key={category} className="checklist-category">
              <h3>{category}</h3>
              <div className="category-items">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`checklist-item ${checklist[item.id] ? 'completed' : ''}`}
                    onClick={() => toggleItem(item.id)}
                  >
                    <div className="checkbox">
                      {checklist[item.id] && <FiCheck />}
                    </div>
                    <span className="item-text">{item.item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Checklist;


