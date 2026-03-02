import React, { useState, useEffect } from 'react';
import { FaUsers, FaHandsHelping, FaClock, FaMedal, FaMapMarkerAlt, FaTimes, FaCheck, FaUserPlus } from 'react-icons/fa';
import axios from 'axios';
import io from 'socket.io-client';
import './Volunteers.css';

const SOCKET_URL = 'http://localhost:5001';

const API_URL = 'http://localhost:5001/api';

const skillOptions = [
  'First Aid',
  'Medical Care',
  'Search & Rescue',
  'Firefighting',
  'Transportation',
  'Communication',
  'Counseling',
  'Food Distribution',
  'Shelter Management',
  'Water Purification',
  'Technical Support',
  'Language Translation',
  'Child Care',
  'Elder Care',
  'Document Management',
  'Logistics',
  'Other'
];

const availabilityOptions = [
  'Full-time',
  'Part-time',
  'Weekends',
  'On-call',
  'Emergency Only'
];

const Volunteers = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [volunteers, setVolunteers] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [stats, setStats] = useState({
    totalVolunteers: 0,
    totalHours: 0,
    totalMissions: 0,
    skillsDistribution: []
  });
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    pincode: '',
    skills: [],
    availability: 'On-call',
    experience: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelationship: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();

    const socket = io(SOCKET_URL);

    socket.on('volunteer_updated', (updatedVolunteer) => {
      if (updatedVolunteer.status === 'Approved' || updatedVolunteer.status === 'Active') {
        // Check if already in list to avoid duplicates (though usually fetchData handles initial load)
        setVolunteers(prev => {
          const exists = prev.find(v => v._id === updatedVolunteer._id);
          if (exists) return prev.map(v => v._id === updatedVolunteer._id ? updatedVolunteer : v);
          return [updatedVolunteer, ...prev];
        });
      }
    });

    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    if (showRegistrationModal) {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setFormData(prev => ({
          ...prev,
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || ''
        }));
      }
    }
  }, [showRegistrationModal]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [volunteersRes, statsRes, opportunitiesRes] = await Promise.all([
        axios.get(`${API_URL}/volunteers`),
        axios.get(`${API_URL}/volunteers/stats`),
        axios.get(`${API_URL}/volunteers/opportunities/list`)
      ]);
      setVolunteers(volunteersRes.data);
      setStats(statsRes.data);
      setOpportunities(opportunitiesRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
      // Set mock data for demo
      setStats({
        totalVolunteers: 1247,
        totalHours: 45680,
        totalMissions: 328,
        skillsDistribution: [
          { _id: 'First Aid', count: 456 },
          { _id: 'Search & Rescue', count: 234 },
          { _id: 'Food Distribution', count: 189 },
          { _id: 'Medical Care', count: 156 },
          { _id: 'Counseling', count: 98 }
        ]
      });
      setOpportunities([
        {
          _id: '1',
          title: 'Emergency Response Team',
          description: 'Join our rapid response team for immediate disaster relief.',
          location: 'Multiple Locations',
          skills: ['First Aid', 'Search & Rescue'],
          urgency: 'High',
          volunteers_needed: 10,
          volunteers_registered: 6
        },
        {
          _id: '2',
          title: 'Food Distribution Drive',
          description: 'Help distribute food supplies to affected communities.',
          location: 'Delhi NCR',
          skills: ['Food Distribution', 'Logistics'],
          urgency: 'Medium',
          volunteers_needed: 20,
          volunteers_registered: 12
        },
        {
          _id: '3',
          title: 'Medical Camp Support',
          description: 'Assist medical professionals in relief camps.',
          location: 'Chennai',
          skills: ['Medical Care', 'First Aid'],
          urgency: 'High',
          volunteers_needed: 15,
          volunteers_registered: 8
        },
        {
          _id: '4',
          title: 'Shelter Management',
          description: 'Help manage temporary shelters for displaced families.',
          location: 'Mumbai',
          skills: ['Shelter Management', 'Counseling'],
          urgency: 'Medium',
          volunteers_needed: 8,
          volunteers_registered: 5
        }
      ]);
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillToggle = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.phone || !formData.city || !formData.state) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.skills.length === 0) {
      setError('Please select at least one skill');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { 'x-auth-token': token }
      };

      await axios.post(`${API_URL}/volunteers/register`, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        location: {
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        },
        skills: formData.skills,
        availability: formData.availability,
        experience: formData.experience,
        emergencyContact: {
          name: formData.emergencyName,
          phone: formData.emergencyPhone,
          relationship: formData.emergencyRelationship
        }
      }, config);
      setSubmitted(true);
      fetchData();
    } catch (err) {
      console.error('Error registering:', err);
      setError(err.response?.data?.msg || 'Registration failed. Please try again.');
      // setSubmitted(true); // Removed fake success
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      city: '',
      state: '',
      pincode: '',
      skills: [],
      availability: 'On-call',
      experience: '',
      emergencyName: '',
      emergencyPhone: '',
      emergencyRelationship: ''
    });
    setSubmitted(false);
    setShowRegistrationModal(false);
  };

  return (
    <div className="volunteers-page">
      {/* Hero Section */}
      <div className="volunteers-hero">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1>Volunteer With Us</h1>
          <p>Join our network of dedicated volunteers making a difference in disaster-affected communities</p>
          <button className="btn-register-hero" onClick={() => setShowRegistrationModal(true)}>
            <FaUserPlus /> Become a Volunteer
          </button>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <FaUsers />
              </div>
              <div className="stat-info">
                <h3>{stats.totalVolunteers.toLocaleString()}</h3>
                <p>Active Volunteers</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FaClock />
              </div>
              <div className="stat-info">
                <h3>{stats.totalHours.toLocaleString()}</h3>
                <p>Hours Contributed</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FaMedal />
              </div>
              <div className="stat-info">
                <h3>{stats.totalMissions}</h3>
                <p>Missions Completed</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FaHandsHelping />
              </div>
              <div className="stat-info">
                <h3>28</h3>
                <p>States Covered</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="container">
        <div className="tabs-container">
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`tab ${activeTab === 'opportunities' ? 'active' : ''}`}
              onClick={() => setActiveTab('opportunities')}
            >
              Opportunities
            </button>
            <button
              className={`tab ${activeTab === 'volunteers' ? 'active' : ''}`}
              onClick={() => setActiveTab('volunteers')}
            >
              Our Volunteers
            </button>
          </div>

          <div className="tab-content">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="overview-tab">
                <div className="overview-grid">
                  <div className="overview-card why-volunteer">
                    <h2>Why Volunteer?</h2>
                    <ul>
                      <li>
                        <FaCheck className="check-icon" />
                        <span>Make a real difference in people's lives during their most vulnerable moments</span>
                      </li>
                      <li>
                        <FaCheck className="check-icon" />
                        <span>Receive professional training in disaster response and emergency management</span>
                      </li>
                      <li>
                        <FaCheck className="check-icon" />
                        <span>Join a community of like-minded individuals committed to helping others</span>
                      </li>
                      <li>
                        <FaCheck className="check-icon" />
                        <span>Develop valuable skills in first aid, communication, and crisis management</span>
                      </li>
                      <li>
                        <FaCheck className="check-icon" />
                        <span>Flexible commitment options to fit your schedule</span>
                      </li>
                    </ul>
                    <button className="btn-join" onClick={() => setShowRegistrationModal(true)}>
                      Join Our Team
                    </button>
                  </div>

                  <div className="overview-card skills-needed">
                    <h2>Skills We Need</h2>
                    <div className="skills-chart">
                      {stats.skillsDistribution.slice(0, 5).map((skill, index) => (
                        <div key={skill._id} className="skill-bar-container">
                          <div className="skill-label">{skill._id}</div>
                          <div className="skill-bar-bg">
                            <div
                              className="skill-bar-fill"
                              style={{
                                width: `${(skill.count / (stats.skillsDistribution[0]?.count || 1)) * 100}%`,
                                animationDelay: `${index * 0.1}s`
                              }}
                            ></div>
                          </div>
                          <div className="skill-count">{skill.count}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="overview-card how-it-works">
                    <h2>How It Works</h2>
                    <div className="steps">
                      <div className="step">
                        <div className="step-number">1</div>
                        <h4>Register</h4>
                        <p>Fill out the volunteer registration form with your details and skills</p>
                      </div>
                      <div className="step">
                        <div className="step-number">2</div>
                        <h4>Training</h4>
                        <p>Complete online and in-person training modules</p>
                      </div>
                      <div className="step">
                        <div className="step-number">3</div>
                        <h4>Get Deployed</h4>
                        <p>Join active missions based on your skills and availability</p>
                      </div>
                      <div className="step">
                        <div className="step-number">4</div>
                        <h4>Make Impact</h4>
                        <p>Help communities recover and rebuild after disasters</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Opportunities Tab */}
            {activeTab === 'opportunities' && (
              <div className="opportunities-tab">
                <h2>Current Volunteer Opportunities</h2>
                <div className="opportunities-grid">
                  {opportunities.map(opp => (
                    <div key={opp._id} className="opportunity-card">
                      <div className={`urgency-badge ${opp.urgency.toLowerCase()}`}>
                        {opp.urgency} Priority
                      </div>
                      <h3>{opp.title}</h3>
                      <p>{opp.description}</p>
                      <div className="opportunity-details">
                        <div className="detail">
                          <FaMapMarkerAlt />
                          <span>{opp.location}</span>
                        </div>
                        <div className="skills-required">
                          {opp.skills.map(skill => (
                            <span key={skill} className="skill-tag">{skill}</span>
                          ))}
                        </div>
                      </div>
                      <div className="volunteer-progress">
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${(opp.volunteers_registered / opp.volunteers_needed) * 100}%` }}
                          ></div>
                        </div>
                        <span>{opp.volunteers_registered}/{opp.volunteers_needed} volunteers</span>
                      </div>
                      <button className="btn-apply" onClick={() => setShowRegistrationModal(true)}>
                        Apply Now
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Volunteers Tab */}
            {activeTab === 'volunteers' && (
              <div className="volunteers-tab">
                <h2>Meet Our Volunteers</h2>
                <p className="volunteers-intro">
                  Our volunteers come from all walks of life, united by their commitment to helping others.
                  Here are some of our amazing team members who have made a significant impact.
                </p>
                <div className="volunteers-grid">
                  {[
                    { name: 'Priya Sharma', location: 'Delhi', skills: ['First Aid', 'Counseling'], hours: 234, missions: 12 },
                    { name: 'Rahul Kumar', location: 'Mumbai', skills: ['Search & Rescue', 'Firefighting'], hours: 456, missions: 23 },
                    { name: 'Anita Desai', location: 'Chennai', skills: ['Medical Care', 'First Aid'], hours: 189, missions: 8 },
                    { name: 'Vikram Singh', location: 'Jaipur', skills: ['Transportation', 'Logistics'], hours: 312, missions: 15 },
                    { name: 'Meera Patel', location: 'Ahmedabad', skills: ['Food Distribution', 'Child Care'], hours: 278, missions: 18 },
                    { name: 'Arjun Nair', location: 'Kochi', skills: ['Communication', 'Technical Support'], hours: 145, missions: 6 }
                  ].map((volunteer, index) => (
                    <div key={index} className="volunteer-card">
                      <div className="volunteer-avatar">
                        {volunteer.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <h3>{volunteer.name}</h3>
                      <p className="volunteer-location">
                        <FaMapMarkerAlt /> {volunteer.location}
                      </p>
                      <div className="volunteer-skills">
                        {volunteer.skills.map(skill => (
                          <span key={skill} className="skill-badge">{skill}</span>
                        ))}
                      </div>
                      <div className="volunteer-stats">
                        <div>
                          <strong>{volunteer.hours}</strong>
                          <span>Hours</span>
                        </div>
                        <div>
                          <strong>{volunteer.missions}</strong>
                          <span>Missions</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      {showRegistrationModal && (
        <div className="modal-overlay" onClick={() => !submitted && setShowRegistrationModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={resetForm}>
              <FaTimes />
            </button>

            {submitted ? (
              <div className="success-message">
                <div className="success-icon">
                  <FaCheck />
                </div>
                <h2>Registration Successful!</h2>
                <p>Thank you for registering as a volunteer. We'll contact you soon with next steps.</p>
                <button className="btn-primary" onClick={resetForm}>
                  Close
                </button>
              </div>
            ) : (
              <>
                <h2>Volunteer Registration</h2>
                <p>Complete the form below to join our volunteer network</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                  <div className="form-section">
                    <h3>Personal Information</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Full Name *</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter your full name"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Email *</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Enter your email"
                          required
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Phone *</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="Enter your phone number"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Availability *</label>
                        <select
                          name="availability"
                          value={formData.availability}
                          onChange={handleInputChange}
                        >
                          {availabilityOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Location</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>City *</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          placeholder="Enter your city"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>State *</label>
                        <input
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          placeholder="Enter your state"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Pincode</label>
                        <input
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          placeholder="Enter pincode"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Skills & Experience</h3>
                    <label>Select your skills *</label>
                    <div className="skills-selector">
                      {skillOptions.map(skill => (
                        <button
                          key={skill}
                          type="button"
                          className={`skill-option ${formData.skills.includes(skill) ? 'selected' : ''}`}
                          onClick={() => handleSkillToggle(skill)}
                        >
                          {formData.skills.includes(skill) && <FaCheck />}
                          {skill}
                        </button>
                      ))}
                    </div>
                    <div className="form-group">
                      <label>Previous Experience</label>
                      <textarea
                        name="experience"
                        value={formData.experience}
                        onChange={handleInputChange}
                        placeholder="Describe any relevant experience you have..."
                        rows="3"
                      ></textarea>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Emergency Contact</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Contact Name</label>
                        <input
                          type="text"
                          name="emergencyName"
                          value={formData.emergencyName}
                          onChange={handleInputChange}
                          placeholder="Emergency contact name"
                        />
                      </div>
                      <div className="form-group">
                        <label>Contact Phone</label>
                        <input
                          type="tel"
                          name="emergencyPhone"
                          value={formData.emergencyPhone}
                          onChange={handleInputChange}
                          placeholder="Emergency contact phone"
                        />
                      </div>
                      <div className="form-group">
                        <label>Relationship</label>
                        <input
                          type="text"
                          name="emergencyRelationship"
                          value={formData.emergencyRelationship}
                          onChange={handleInputChange}
                          placeholder="e.g., Spouse, Parent"
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="btn-submit">
                    <FaUserPlus /> Register as Volunteer
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Volunteers;
