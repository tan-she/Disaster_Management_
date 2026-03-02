import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiUser, FiCheckCircle, FiAward, FiAlertCircle, FiBell,
    FiMapPin, FiHeart, FiBook, FiLogOut, FiEdit, FiPhone,
    FiMessageSquare, FiFileText, FiCalendar, FiTrendingUp
} from 'react-icons/fi';
import './CitizenDashboard.css';

const CitizenDashboard = () => {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [myIncidents, setMyIncidents] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (storedUser) {
            setUser(JSON.parse(storedUser));

            // Fetch my incidents
            if (token) {
                fetch('http://localhost:5001/api/incidents', {
                    headers: { 'x-auth-token': token }
                })
                    .then(res => res.json())
                    .then(data => {
                        // Filter client-side for now as the API returns all. 
                        // Ideally API should support ?userId filter or /my-incidents endpoint.
                        // The auth middleware gives us req.user.id but regular GET /incidents might be public/admin.
                        // Let's assume GET /incidents returns all for simplicity and filter here or update backend.
                        // Actually, let's filter by the user ID stored in local state.
                        const userId = JSON.parse(storedUser).id;
                        const userIncidents = data.filter(inc => inc.userId === userId);
                        setMyIncidents(userIncidents);
                    })
                    .catch(err => console.error(err));
            }

        } else {
            navigate('/login');
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    // Mock data for citizen dashboard
    const stats = {
        checklistProgress: 72,
        quizScore: 85,
        activeAlerts: 3,
        nearbyResources: 12
    };

    const recentAlerts = [
        { id: 1, type: 'warning', title: 'Heavy Rainfall Expected', location: 'Your Area', time: '2 hours ago' },
        { id: 2, type: 'info', title: 'Flood Advisory Issued', location: 'Delhi NCR', time: '5 hours ago' },
        { id: 3, type: 'alert', title: 'Earthquake Preparedness Drill', location: 'Local Community', time: '1 day ago' }
    ];

    const preparednessItems = [
        { id: 1, name: 'Emergency Kit', status: 'complete', icon: '🎒' },
        { id: 2, name: 'First Aid Supplies', status: 'complete', icon: '🏥' },
        { id: 3, name: 'Water Storage', status: 'partial', icon: '💧' },
        { id: 4, name: 'Food Supplies', status: 'partial', icon: '🍎' },
        { id: 5, name: 'Emergency Documents', status: 'incomplete', icon: '📄' },
        { id: 6, name: 'Family Emergency Plan', status: 'incomplete', icon: '👨‍👩‍👧‍👦' }
    ];

    const upcomingEvents = [
        { id: 1, title: 'CPR Training Workshop', date: 'Jan 5, 2025', location: 'Community Center' },
        { id: 2, title: 'Disaster Preparedness Seminar', date: 'Jan 12, 2025', location: 'Online' },
        { id: 3, title: 'First Aid Certification', date: 'Jan 20, 2025', location: 'Red Cross Office' }
    ];

    if (!user) return null;

    return (
        <div className="citizen-dashboard">
            {/* Sidebar */}
            <aside className="dashboard-sidebar">
                <div className="sidebar-header">
                    <div className="user-avatar">
                        {user.name?.charAt(0).toUpperCase() || 'C'}
                    </div>
                    <div className="user-info">
                        <h3>{user.name || 'Citizen User'}</h3>
                        <span className="role-badge citizen">Citizen</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        <FiTrendingUp /> Overview
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'alerts' ? 'active' : ''}`}
                        onClick={() => setActiveTab('alerts')}
                    >
                        <FiBell /> My Alerts
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'preparedness' ? 'active' : ''}`}
                        onClick={() => setActiveTab('preparedness')}
                    >
                        <FiCheckCircle /> Preparedness
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'resources' ? 'active' : ''}`}
                        onClick={() => setActiveTab('resources')}
                    >
                        <FiMapPin /> Nearby Resources
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        <FiUser /> My Profile
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'incidents' ? 'active' : ''}`}
                        onClick={() => setActiveTab('incidents')}
                    >
                        <FiAlertCircle /> My Incidents
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <button className="logout-btn" onClick={handleLogout}>
                        <FiLogOut /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main">
                {/* Header */}
                <header className="dashboard-header">
                    <div className="header-content">
                        <h1>Welcome back, {user.name?.split(' ')[0] || 'Citizen'}! 👋</h1>
                        <p>Stay prepared and stay safe. Here's your disaster preparedness overview.</p>
                    </div>
                    <div className="header-actions">
                        <Link to="/report" className="btn-report">
                            <FiAlertCircle /> Report Incident
                        </Link>
                    </div>
                </header>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="tab-content">
                        {/* Stats Grid */}
                        <div className="stats-grid">
                            <div className="stat-card green">
                                <div className="stat-icon"><FiCheckCircle /></div>
                                <div className="stat-content">
                                    <h3>{stats.checklistProgress}%</h3>
                                    <p>Preparedness Score</p>
                                </div>
                                <Link to="/checklist" className="stat-link">Update →</Link>
                            </div>
                            <div className="stat-card blue">
                                <div className="stat-icon"><FiAward /></div>
                                <div className="stat-content">
                                    <h3>{stats.quizScore}%</h3>
                                    <p>Quiz Score</p>
                                </div>
                                <Link to="/quiz" className="stat-link">Take Quiz →</Link>
                            </div>
                            <div className="stat-card orange">
                                <div className="stat-icon"><FiAlertCircle /></div>
                                <div className="stat-content">
                                    <h3>{stats.activeAlerts}</h3>
                                    <p>Active Alerts</p>
                                </div>
                                <Link to="/alerts" className="stat-link">View All →</Link>
                            </div>
                            <div className="stat-card purple">
                                <div className="stat-icon"><FiMapPin /></div>
                                <div className="stat-content">
                                    <h3>{stats.nearbyResources}</h3>
                                    <p>Nearby Resources</p>
                                </div>
                                <Link to="/resources" className="stat-link">Explore →</Link>
                            </div>
                        </div>

                        {/* Recent Alerts */}
                        <div className="content-section">
                            <div className="section-header">
                                <h2><FiBell /> Recent Alerts</h2>
                                <Link to="/alerts" className="view-all">View All</Link>
                            </div>
                            <div className="alerts-list">
                                {recentAlerts.map(alert => (
                                    <div key={alert.id} className={`alert-item ${alert.type}`}>
                                        <div className="alert-icon">
                                            <FiAlertCircle />
                                        </div>
                                        <div className="alert-content">
                                            <h4>{alert.title}</h4>
                                            <p><FiMapPin /> {alert.location} • {alert.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="content-section">
                            <h2>Quick Actions</h2>
                            <div className="quick-actions">
                                <Link to="/checklist" className="action-card">
                                    <FiCheckCircle />
                                    <span>Update Checklist</span>
                                </Link>
                                <Link to="/quiz" className="action-card">
                                    <FiAward />
                                    <span>Take Safety Quiz</span>
                                </Link>
                                <Link to="/forum" className="action-card">
                                    <FiMessageSquare />
                                    <span>Community Forum</span>
                                </Link>
                                <Link to="/volunteers" className="action-card">
                                    <FiHeart />
                                    <span>Volunteer</span>
                                </Link>
                                <Link to="/disasters" className="action-card">
                                    <FiBook />
                                    <span>Learn About Disasters</span>
                                </Link>
                                <Link to="/relief" className="action-card">
                                    <FiFileText />
                                    <span>Request Relief</span>
                                </Link>
                            </div>
                        </div>

                        {/* Upcoming Events */}
                        <div className="content-section">
                            <div className="section-header">
                                <h2><FiCalendar /> Upcoming Events</h2>
                            </div>
                            <div className="events-grid">
                                {upcomingEvents.map(event => (
                                    <div key={event.id} className="event-card">
                                        <div className="event-date">
                                            <FiCalendar />
                                            {event.date}
                                        </div>
                                        <h4>{event.title}</h4>
                                        <p><FiMapPin /> {event.location}</p>
                                        <button className="btn-event">Register</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Alerts Tab */}
                {activeTab === 'alerts' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiBell /> My Alert Subscriptions</h2>
                            <p className="section-desc">Manage your alert preferences and view history</p>

                            <div className="alert-settings">
                                <h3>Alert Preferences</h3>
                                <div className="settings-grid">
                                    <label className="setting-item">
                                        <input type="checkbox" defaultChecked />
                                        <span>Earthquake Alerts</span>
                                    </label>
                                    <label className="setting-item">
                                        <input type="checkbox" defaultChecked />
                                        <span>Flood Warnings</span>
                                    </label>
                                    <label className="setting-item">
                                        <input type="checkbox" defaultChecked />
                                        <span>Cyclone Alerts</span>
                                    </label>
                                    <label className="setting-item">
                                        <input type="checkbox" />
                                        <span>Fire Alerts</span>
                                    </label>
                                    <label className="setting-item">
                                        <input type="checkbox" defaultChecked />
                                        <span>Community Updates</span>
                                    </label>
                                    <label className="setting-item">
                                        <input type="checkbox" />
                                        <span>Training Events</span>
                                    </label>
                                </div>
                            </div>

                            <div className="alerts-history">
                                <h3>Alert History</h3>
                                <div className="alerts-list full">
                                    {[...recentAlerts, ...recentAlerts].map((alert, idx) => (
                                        <div key={idx} className={`alert-item ${alert.type}`}>
                                            <div className="alert-icon"><FiAlertCircle /></div>
                                            <div className="alert-content">
                                                <h4>{alert.title}</h4>
                                                <p><FiMapPin /> {alert.location} • {alert.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Preparedness Tab */}
                {activeTab === 'preparedness' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiCheckCircle /> Disaster Preparedness</h2>
                            <p className="section-desc">Track your preparedness for various emergencies</p>

                            <div className="preparedness-overview">
                                <div className="progress-ring">
                                    <div className="ring-content">
                                        <h3>{stats.checklistProgress}%</h3>
                                        <p>Prepared</p>
                                    </div>
                                </div>
                                <div className="preparedness-stats">
                                    <div className="prep-stat">
                                        <span className="count green">3</span>
                                        <span className="label">Completed</span>
                                    </div>
                                    <div className="prep-stat">
                                        <span className="count orange">2</span>
                                        <span className="label">In Progress</span>
                                    </div>
                                    <div className="prep-stat">
                                        <span className="count red">1</span>
                                        <span className="label">Not Started</span>
                                    </div>
                                </div>
                            </div>

                            <div className="preparedness-items">
                                <h3>Checklist Items</h3>
                                <div className="items-grid">
                                    {preparednessItems.map(item => (
                                        <div key={item.id} className={`prep-item ${item.status}`}>
                                            <span className="item-icon">{item.icon}</span>
                                            <span className="item-name">{item.name}</span>
                                            <span className={`status-badge ${item.status}`}>
                                                {item.status === 'complete' ? '✓' : item.status === 'partial' ? '◐' : '○'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <Link to="/checklist" className="btn-update">
                                    <FiEdit /> Update My Checklist
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* Resources Tab */}
                {activeTab === 'resources' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiMapPin /> Nearby Resources</h2>
                            <p className="section-desc">Find emergency resources and services near you</p>

                            <div className="resources-grid">
                                <div className="resource-card hospital">
                                    <div className="resource-icon">🏥</div>
                                    <h4>City Hospital</h4>
                                    <p>2.3 km away</p>
                                    <span className="resource-type">Hospital</span>
                                    <button className="btn-directions">Get Directions</button>
                                </div>
                                <div className="resource-card shelter">
                                    <div className="resource-icon">🏠</div>
                                    <h4>Community Shelter</h4>
                                    <p>1.5 km away</p>
                                    <span className="resource-type">Shelter</span>
                                    <button className="btn-directions">Get Directions</button>
                                </div>
                                <div className="resource-card fire">
                                    <div className="resource-icon">🚒</div>
                                    <h4>Fire Station</h4>
                                    <p>3.1 km away</p>
                                    <span className="resource-type">Emergency</span>
                                    <button className="btn-directions">Get Directions</button>
                                </div>
                                <div className="resource-card police">
                                    <div className="resource-icon">🚔</div>
                                    <h4>Police Station</h4>
                                    <p>1.8 km away</p>
                                    <span className="resource-type">Emergency</span>
                                    <button className="btn-directions">Get Directions</button>
                                </div>
                                <div className="resource-card relief">
                                    <div className="resource-icon">📦</div>
                                    <h4>Relief Distribution Center</h4>
                                    <p>4.2 km away</p>
                                    <span className="resource-type">Relief</span>
                                    <button className="btn-directions">Get Directions</button>
                                </div>
                                <div className="resource-card medical">
                                    <div className="resource-icon">💊</div>
                                    <h4>Pharmacy</h4>
                                    <p>0.8 km away</p>
                                    <span className="resource-type">Medical</span>
                                    <button className="btn-directions">Get Directions</button>
                                </div>
                            </div>

                            <div className="emergency-contacts">
                                <h3><FiPhone /> Emergency Contacts</h3>
                                <div className="contacts-grid">
                                    <div className="contact-item">
                                        <span className="contact-number">112</span>
                                        <span className="contact-name">National Emergency</span>
                                    </div>
                                    <div className="contact-item">
                                        <span className="contact-number">101</span>
                                        <span className="contact-name">Fire Services</span>
                                    </div>
                                    <div className="contact-item">
                                        <span className="contact-number">102</span>
                                        <span className="contact-name">Ambulance</span>
                                    </div>
                                    <div className="contact-item">
                                        <span className="contact-number">100</span>
                                        <span className="contact-name">Police</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiUser /> My Profile</h2>
                            <p className="section-desc">Manage your profile and settings</p>

                            <div className="profile-card">
                                <div className="profile-header">
                                    <div className="profile-avatar">
                                        {user.name?.charAt(0).toUpperCase() || 'C'}
                                    </div>
                                    <div className="profile-info">
                                        <h3>{user.name || 'Citizen User'}</h3>
                                        <p>{user.email}</p>
                                        <span className="member-since">Member since December 2024</span>
                                    </div>
                                    <button className="btn-edit-profile">
                                        <FiEdit /> Edit Profile
                                    </button>
                                </div>

                                <div className="profile-details">
                                    <div className="detail-group">
                                        <label>Full Name</label>
                                        <input type="text" defaultValue={user.name || ''} disabled />
                                    </div>
                                    <div className="detail-group">
                                        <label>Email</label>
                                        <input type="email" defaultValue={user.email || ''} disabled />
                                    </div>
                                    <div className="detail-group">
                                        <label>Phone</label>
                                        <input type="tel" placeholder="Add phone number" />
                                    </div>
                                    <div className="detail-group">
                                        <label>Location</label>
                                        <input type="text" placeholder="Add your location" />
                                    </div>
                                </div>

                                <div className="profile-actions">
                                    <button className="btn-save">Save Changes</button>
                                    <button className="btn-password">Change Password</button>
                                </div>
                            </div>

                            <div className="danger-zone">
                                <h3>Danger Zone</h3>
                                <p>Once you delete your account, there is no going back.</p>
                                <button className="btn-delete">Delete Account</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* My Incidents Tab */}
                {activeTab === 'incidents' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiAlertCircle /> My Reported Incidents</h2>
                            <p className="section-desc">Track status of emergencies you've reported</p>

                            <div className="alerts-list full">
                                {myIncidents.length === 0 ? (
                                    <p>You haven't reported any incidents yet.</p>
                                ) : (
                                    myIncidents.map(incident => (
                                        <div key={incident._id} className={`alert-item ${incident.status === 'Verified' ? 'success' : 'warning'}`}>
                                            <div className="alert-icon"><FiAlertCircle /></div>
                                            <div className="alert-content">
                                                <h4>{incident.type} <span className={`status-badge ${incident.status.toLowerCase()}`}>{incident.status}</span></h4>
                                                <p><FiMapPin /> {incident.location}</p>
                                                <p className="description">{incident.description}</p>
                                                <p className="date">{new Date(incident.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default CitizenDashboard;
