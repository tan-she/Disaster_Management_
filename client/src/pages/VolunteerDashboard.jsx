import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiUser, FiCheckCircle, FiAward, FiClock,
    FiMapPin, FiHeart, FiCalendar, FiLogOut, FiStar,
    FiUsers, FiTrendingUp, FiActivity, FiTarget, FiBriefcase
} from 'react-icons/fi';
import './VolunteerDashboard.css';

const VolunteerDashboard = () => {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [verifiedIncidents, setVerifiedIncidents] = useState([]);
    const [myAssignments, setMyAssignments] = useState([]);
    const navigate = useNavigate();

    const fetchIncidents = () => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (!storedUser) return;

        fetch('http://localhost:5001/api/incidents')
            .then(res => res.json())
            .then(data => {
                // Verified incidents that I am NOT assigned to
                const verified = data.filter(inc =>
                    inc.status === 'Verified' &&
                    (!inc.assignedTo || !inc.assignedTo.includes(storedUser.id))
                );
                setVerifiedIncidents(verified);

                // Incidents I AM assigned to
                const assigned = data.filter(inc =>
                    inc.assignedTo && inc.assignedTo.includes(storedUser.id)
                );
                setMyAssignments(assigned);
            })
            .catch(err => console.error(err));
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
            fetchIncidents();
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const handleJoinMission = async (incidentId) => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5001/api/incidents/${incidentId}/join`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                }
            });

            if (res.ok) {
                alert("Successfully joined the mission! Check 'My Missions'.");
                fetchIncidents(); // Refresh lists
                setActiveTab('missions');
            } else {
                const err = await res.json();
                alert(err.msg || "Failed to join mission");
            }
        } catch (err) {
            console.error(err);
            alert("Error joining mission");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    // Mock data for volunteer dashboard
    const stats = {
        hoursContributed: 156,
        missionsCompleted: 12,
        activeMissions: 2,
        impactScore: 89,
        rank: 'Gold'
    };

    const activeMissions = [
        {
            id: 1,
            title: 'Flood Relief Distribution',
            location: 'Chennai, Tamil Nadu',
            date: 'Dec 28-30, 2024',
            status: 'In Progress',
            progress: 65,
            volunteersNeeded: 15,
            volunteersJoined: 12
        },
        {
            id: 2,
            title: 'Medical Camp Support',
            location: 'Mumbai, Maharashtra',
            date: 'Jan 2-5, 2025',
            status: 'Upcoming',
            progress: 0,
            volunteersNeeded: 10,
            volunteersJoined: 7
        }
    ];

    const availableMissions = [
        {
            id: 3,
            title: 'Emergency Response Team',
            location: 'Delhi NCR',
            urgency: 'High',
            skills: ['First Aid', 'Search & Rescue'],
            date: 'Jan 8-12, 2025'
        },
        {
            id: 4,
            title: 'Food Distribution Drive',
            location: 'Kolkata, West Bengal',
            urgency: 'Medium',
            skills: ['Logistics', 'Food Distribution'],
            date: 'Jan 15-17, 2025'
        },
        {
            id: 5,
            title: 'Shelter Management',
            location: 'Bangalore, Karnataka',
            urgency: 'Medium',
            skills: ['Shelter Management', 'Counseling'],
            date: 'Jan 20-25, 2025'
        }
    ];

    const completedMissions = [
        { id: 101, title: 'Earthquake Relief - Gujarat', date: 'Nov 2024', hours: 24, rating: 5 },
        { id: 102, title: 'Flood Response - Assam', date: 'Oct 2024', hours: 36, rating: 5 },
        { id: 103, title: 'Cyclone Preparedness - Odisha', date: 'Sep 2024', hours: 18, rating: 4 },
        { id: 104, title: 'Medical Camp - Rural Bihar', date: 'Aug 2024', hours: 28, rating: 5 },
        { id: 105, title: 'Fire Safety Training', date: 'Jul 2024', hours: 12, rating: 4 }
    ];

    const certifications = [
        { name: 'First Aid Certified', date: 'Jan 2024', status: 'Active', expiry: 'Jan 2026' },
        { name: 'Search & Rescue Basic', date: 'Mar 2024', status: 'Active', expiry: 'Mar 2026' },
        { name: 'Disaster Response Training', date: 'Jun 2024', status: 'Active', expiry: 'Jun 2025' }
    ];

    const trainingModules = [
        { id: 1, name: 'Advanced First Aid', progress: 75, duration: '4 hours' },
        { id: 2, name: 'Crisis Communication', progress: 100, duration: '2 hours' },
        { id: 3, name: 'Water Rescue Basics', progress: 30, duration: '6 hours' },
        { id: 4, name: 'Psychological First Aid', progress: 0, duration: '3 hours' }
    ];

    if (!user) return null;

    return (
        <div className="volunteer-dashboard">
            {/* Sidebar */}
            <aside className="dashboard-sidebar volunteer">
                <div className="sidebar-header">
                    <div className="user-avatar volunteer">
                        {user.name?.charAt(0).toUpperCase() || 'V'}
                    </div>
                    <div className="user-info">
                        <h3>{user.name || 'Volunteer User'}</h3>
                        <span className="role-badge volunteer">Volunteer</span>
                    </div>
                </div>

                <div className="volunteer-rank">
                    <FiAward className="rank-icon" />
                    <div className="rank-info">
                        <span className="rank-label">Current Rank</span>
                        <span className="rank-value">{stats.rank} Volunteer</span>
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
                        className={`nav-item ${activeTab === 'missions' ? 'active' : ''}`}
                        onClick={() => setActiveTab('missions')}
                    >
                        <FiTarget /> My Missions
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'available' ? 'active' : ''}`}
                        onClick={() => setActiveTab('available')}
                    >
                        <FiBriefcase /> Available Missions
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'training' ? 'active' : ''}`}
                        onClick={() => setActiveTab('training')}
                    >
                        <FiAward /> Training & Certs
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        <FiUser /> My Profile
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
                <header className="dashboard-header volunteer">
                    <div className="header-content">
                        <h1>Welcome, {user.name?.split(' ')[0] || 'Volunteer'}! 💪</h1>
                        <p>Thank you for making a difference. Here's your volunteer dashboard.</p>
                    </div>
                    <div className="header-actions">
                        <Link to="/volunteers" className="btn-find-missions">
                            <FiTarget /> Find Missions
                        </Link>
                    </div>
                </header>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="tab-content">
                        {/* Stats Grid */}
                        <div className="stats-grid volunteer">
                            <div className="stat-card hours">
                                <div className="stat-icon"><FiClock /></div>
                                <div className="stat-content">
                                    <h3>{stats.hoursContributed}</h3>
                                    <p>Hours Contributed</p>
                                </div>
                            </div>
                            <div className="stat-card missions">
                                <div className="stat-icon"><FiCheckCircle /></div>
                                <div className="stat-content">
                                    <h3>{stats.missionsCompleted}</h3>
                                    <p>Missions Completed</p>
                                </div>
                            </div>
                            <div className="stat-card active">
                                <div className="stat-icon"><FiActivity /></div>
                                <div className="stat-content">
                                    <h3>{stats.activeMissions}</h3>
                                    <p>Active Missions</p>
                                </div>
                            </div>
                            <div className="stat-card impact">
                                <div className="stat-icon"><FiStar /></div>
                                <div className="stat-content">
                                    <h3>{stats.impactScore}</h3>
                                    <p>Impact Score</p>
                                </div>
                            </div>
                        </div>

                        {/* Active Missions */}
                        <div className="content-section">
                            <div className="section-header">
                                <h2><FiActivity /> Active Missions</h2>
                                <button className="view-all" onClick={() => setActiveTab('missions')}>View All</button>
                            </div>
                            <div className="missions-grid">
                                {myAssignments.map(mission => (
                                    <div key={mission._id} className="mission-card active">
                                        <div className="mission-status">{mission.status}</div>
                                        <h3>{mission.type} - {mission.location}</h3>
                                        <div className="mission-details">
                                            <span><FiMapPin /> {mission.location}</span>
                                            <span><FiCalendar /> {new Date(mission.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className="mission-progress">
                                            <div className="progress-header">
                                                <span>Progress</span>
                                                <span>0%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill" style={{ width: `0%` }}></div>
                                            </div>
                                        </div>
                                        <div className="mission-volunteers">
                                            <FiUsers /> {mission.assignedTo?.length || 1} volunteers
                                        </div>
                                        <button className="btn-mission-action">View Details</button>
                                    </div>
                                ))}

                                {activeMissions.map(mission => (
                                    <div key={mission.id} className="mission-card active">
                                        <div className="mission-status">{mission.status}</div>
                                        <h3>{mission.title}</h3>
                                        <div className="mission-details">
                                            <span><FiMapPin /> {mission.location}</span>
                                            <span><FiCalendar /> {mission.date}</span>
                                        </div>
                                        <div className="mission-progress">
                                            <div className="progress-header">
                                                <span>Progress</span>
                                                <span>{mission.progress}%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill" style={{ width: `${mission.progress}%` }}></div>
                                            </div>
                                        </div>
                                        <div className="mission-volunteers">
                                            <FiUsers /> {mission.volunteersJoined}/{mission.volunteersNeeded} volunteers
                                        </div>
                                        <button className="btn-mission-action">View Details</button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="content-section">
                            <h2><FiClock /> Recent Activity</h2>
                            <div className="activity-timeline">
                                <div className="timeline-item">
                                    <div className="timeline-icon check"><FiCheckCircle /></div>
                                    <div className="timeline-content">
                                        <h4>Completed 8 hours at Flood Relief Distribution</h4>
                                        <p>Chennai, Tamil Nadu • 2 days ago</p>
                                    </div>
                                </div>
                                <div className="timeline-item">
                                    <div className="timeline-icon star"><FiStar /></div>
                                    <div className="timeline-content">
                                        <h4>Earned 5-star rating for Medical Camp Support</h4>
                                        <p>Mumbai, Maharashtra • 5 days ago</p>
                                    </div>
                                </div>
                                <div className="timeline-item">
                                    <div className="timeline-icon award"><FiAward /></div>
                                    <div className="timeline-content">
                                        <h4>Completed "Crisis Communication" training module</h4>
                                        <p>Online • 1 week ago</p>
                                    </div>
                                </div>
                                <div className="timeline-item">
                                    <div className="timeline-icon join"><FiHeart /></div>
                                    <div className="timeline-content">
                                        <h4>Joined "Medical Camp Support" mission</h4>
                                        <p>Mumbai, Maharashtra • 2 weeks ago</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Leaderboard */}
                        <div className="content-section">
                            <h2><FiTrendingUp /> Volunteer Leaderboard</h2>
                            <div className="leaderboard">
                                <div className="leaderboard-item rank-1">
                                    <span className="position">1</span>
                                    <div className="leader-avatar">PS</div>
                                    <div className="leader-info">
                                        <h4>Priya Sharma</h4>
                                        <p>456 hours • 23 missions</p>
                                    </div>
                                    <span className="leader-badge">🏆</span>
                                </div>
                                <div className="leaderboard-item rank-2">
                                    <span className="position">2</span>
                                    <div className="leader-avatar">RK</div>
                                    <div className="leader-info">
                                        <h4>Rahul Kumar</h4>
                                        <p>389 hours • 19 missions</p>
                                    </div>
                                    <span className="leader-badge">🥈</span>
                                </div>
                                <div className="leaderboard-item rank-3">
                                    <span className="position">3</span>
                                    <div className="leader-avatar">AD</div>
                                    <div className="leader-info">
                                        <h4>Anita Desai</h4>
                                        <p>312 hours • 15 missions</p>
                                    </div>
                                    <span className="leader-badge">🥉</span>
                                </div>
                                <div className="leaderboard-item current">
                                    <span className="position">8</span>
                                    <div className="leader-avatar you">{user.name?.charAt(0) || 'Y'}</div>
                                    <div className="leader-info">
                                        <h4>{user.name} (You)</h4>
                                        <p>{stats.hoursContributed} hours • {stats.missionsCompleted} missions</p>
                                    </div>
                                    <span className="leader-badge">⭐</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* My Missions Tab */}
                {activeTab === 'missions' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiActivity /> Active Missions</h2>
                            <div className="missions-list">
                                {myAssignments.map(mission => (
                                    <div key={mission._id} className="mission-card-large">
                                        <div className="mission-header">
                                            <div className="mission-status">{mission.status}</div>
                                            <h3>{mission.type}</h3>
                                        </div>
                                        <div className="mission-body">
                                            <div className="mission-info-grid">
                                                <div className="info-item">
                                                    <FiMapPin />
                                                    <span>{mission.location}</span>
                                                </div>
                                                <div className="info-item">
                                                    <FiCalendar />
                                                    <span>{new Date(mission.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                <div className="info-item">
                                                    <FiUsers />
                                                    <span>{mission.assignedTo?.length || 1} volunteers</span>
                                                </div>
                                            </div>
                                            <div className="mission-progress large">
                                                <div className="progress-header">
                                                    <span>Mission Progress</span>
                                                    <span>0%</span>
                                                </div>
                                                <div className="progress-bar">
                                                    <div className="progress-fill" style={{ width: `0%` }}></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mission-actions">
                                            <button className="btn-primary">Check In</button>
                                            <button className="btn-secondary">View Details</button>
                                            <button className="btn-secondary">Log Hours</button>
                                        </div>
                                    </div>
                                ))}

                                {activeMissions.map(mission => (
                                    <div key={mission.id} className="mission-card-large">
                                        <div className="mission-header">
                                            <div className="mission-status">{mission.status}</div>
                                            <h3>{mission.title}</h3>
                                        </div>
                                        <div className="mission-body">
                                            <div className="mission-info-grid">
                                                <div className="info-item">
                                                    <FiMapPin />
                                                    <span>{mission.location}</span>
                                                </div>
                                                <div className="info-item">
                                                    <FiCalendar />
                                                    <span>{mission.date}</span>
                                                </div>
                                                <div className="info-item">
                                                    <FiUsers />
                                                    <span>{mission.volunteersJoined}/{mission.volunteersNeeded} volunteers</span>
                                                </div>
                                            </div>
                                            <div className="mission-progress large">
                                                <div className="progress-header">
                                                    <span>Mission Progress</span>
                                                    <span>{mission.progress}%</span>
                                                </div>
                                                <div className="progress-bar">
                                                    <div className="progress-fill" style={{ width: `${mission.progress}%` }}></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mission-actions">
                                            <button className="btn-primary">Check In</button>
                                            <button className="btn-secondary">View Details</button>
                                            <button className="btn-secondary">Log Hours</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="content-section">
                            <h2><FiCheckCircle /> Completed Missions</h2>
                            <div className="completed-missions-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Mission</th>
                                            <th>Date</th>
                                            <th>Hours</th>
                                            <th>Rating</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {completedMissions.map(mission => (
                                            <tr key={mission.id}>
                                                <td>{mission.title}</td>
                                                <td>{mission.date}</td>
                                                <td>{mission.hours} hrs</td>
                                                <td>
                                                    <span className="rating">
                                                        {[...Array(mission.rating)].map((_, i) => (
                                                            <FiStar key={i} className="star filled" />
                                                        ))}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Available Missions Tab */}
                {activeTab === 'available' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiBriefcase /> Available Missions</h2>
                            <p className="section-desc">Browse and apply for volunteer opportunities</p>

                            <div className="available-missions-grid">
                                {verifiedIncidents.length > 0 ? verifiedIncidents.map(incident => (
                                    <div key={incident._id} className="available-mission-card">
                                        <div className={`urgency-badge ${incident.severity ? incident.severity.toLowerCase() : 'medium'}`}>
                                            {incident.severity || 'Medium'} Priority
                                        </div>
                                        <h3>{incident.type} - {incident.location}</h3>
                                        <div className="mission-details">
                                            <span><FiMapPin /> {incident.location}</span>
                                            <span><FiCalendar /> {new Date(incident.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className="skills-required">
                                            <span className="skill-tag">Disaster Relief</span>
                                            <span className="skill-tag">Rescue</span>
                                        </div>
                                        <p className="mission-desc">{incident.description ? incident.description.substring(0, 80) : 'No description'}...</p>
                                        <button
                                            className="btn-apply"
                                            onClick={() => handleJoinMission(incident._id)}
                                        >
                                            Respond Now
                                        </button>
                                    </div>
                                )) : (
                                    <p>No new verified incidents available at the moment.</p>
                                )}

                                {availableMissions.map(mission => (
                                    <div key={mission.id} className="available-mission-card">
                                        <div className={`urgency-badge ${mission.urgency.toLowerCase()}`}>
                                            {mission.urgency} Priority
                                        </div>
                                        <h3>{mission.title}</h3>
                                        <div className="mission-details">
                                            <span><FiMapPin /> {mission.location}</span>
                                            <span><FiCalendar /> {mission.date}</span>
                                        </div>
                                        <div className="skills-required">
                                            {mission.skills.map(skill => (
                                                <span key={skill} className="skill-tag">{skill}</span>
                                            ))}
                                        </div>
                                        <button className="btn-apply" onClick={() => alert("This is a mock mission. Try the real verified incidents above!")}>Apply Now</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Training Tab */}
                {activeTab === 'training' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiAward /> My Certifications</h2>
                            <div className="certifications-grid">
                                {certifications.map((cert, idx) => (
                                    <div key={idx} className="cert-card">
                                        <div className="cert-icon"><FiAward /></div>
                                        <div className="cert-info">
                                            <h4>{cert.name}</h4>
                                            <p>Earned: {cert.date}</p>
                                            <p>Expires: {cert.expiry}</p>
                                        </div>
                                        <span className={`cert-status ${cert.status.toLowerCase()}`}>{cert.status}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="content-section">
                            <h2><FiCalendar /> Training Modules</h2>
                            <div className="training-modules">
                                {trainingModules.map(module => (
                                    <div key={module.id} className="training-card">
                                        <div className="training-info">
                                            <h4>{module.name}</h4>
                                            <p>Duration: {module.duration}</p>
                                        </div>
                                        <div className="training-progress">
                                            <div className="progress-bar">
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: `${module.progress}%` }}
                                                ></div>
                                            </div>
                                            <span>{module.progress}%</span>
                                        </div>
                                        <button className={`btn-training ${module.progress === 100 ? 'completed' : module.progress > 0 ? 'continue' : 'start'}`}>
                                            {module.progress === 100 ? 'Completed' : module.progress > 0 ? 'Continue' : 'Start'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="tab-content">
                        <div className="content-section">
                            <h2><FiUser /> Volunteer Profile</h2>

                            <div className="volunteer-profile-card">
                                <div className="profile-header">
                                    <div className="profile-avatar large">
                                        {user.name?.charAt(0).toUpperCase() || 'V'}
                                    </div>
                                    <div className="profile-info">
                                        <h3>{user.name || 'Volunteer User'}</h3>
                                        <p>{user.email}</p>
                                        <div className="profile-badges">
                                            <span className="badge gold"><FiAward /> Gold Volunteer</span>
                                            <span className="badge verified"><FiCheckCircle /> Verified</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="profile-stats">
                                    <div className="profile-stat">
                                        <span className="value">{stats.hoursContributed}</span>
                                        <span className="label">Hours</span>
                                    </div>
                                    <div className="profile-stat">
                                        <span className="value">{stats.missionsCompleted}</span>
                                        <span className="label">Missions</span>
                                    </div>
                                    <div className="profile-stat">
                                        <span className="value">{certifications.length}</span>
                                        <span className="label">Certifications</span>
                                    </div>
                                    <div className="profile-stat">
                                        <span className="value">{stats.impactScore}</span>
                                        <span className="label">Impact Score</span>
                                    </div>
                                </div>

                                <div className="profile-skills">
                                    <h4>Skills</h4>
                                    <div className="skills-list">
                                        <span className="skill-badge">First Aid</span>
                                        <span className="skill-badge">Search & Rescue</span>
                                        <span className="skill-badge">Medical Care</span>
                                        <span className="skill-badge">Crisis Communication</span>
                                        <span className="skill-badge">Food Distribution</span>
                                    </div>
                                </div>

                                <div className="profile-actions">
                                    <button className="btn-primary">Edit Profile</button>
                                    <button className="btn-secondary">Download Certificate</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default VolunteerDashboard;
