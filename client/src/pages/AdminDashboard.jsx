import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FiUsers, FiAlertCircle, FiSettings, FiLogOut,
  FiTrendingUp, FiBarChart2, FiPieChart, FiMap, FiDatabase,
  FiFileText, FiMessageSquare, FiHeart, FiShield, FiEdit,
  FiTrash2, FiPlus, FiCheck, FiX, FiEye, FiBell, FiActivity, FiAlertTriangle, FiCheckCircle
} from 'react-icons/fi';
import io from 'socket.io-client';
import './AdminDashboard.css';

const SOCKET_URL = 'http://localhost:5001';

const API_URL = 'http://localhost:5001/api';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [volunteersList, setVolunteersList] = useState([]);
  const [reliefList, setReliefList] = useState([]);
  const [alertsList, setAlertsList] = useState([]);
  const [incidentsList, setIncidentsList] = useState([]);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [newAlert, setNewAlert] = useState({
    title: '',
    location: '',
    severity: 'medium',
    type: 'Flood',
    description: ''
  });
  const [showUserModal, setShowUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'citizen'
  });
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [selectedVolunteers, setSelectedVolunteers] = useState([]);
  const [disasterContentList, setDisasterContentList] = useState([]);
  const [donationsList, setDonationsList] = useState([]);
  const [showContentModal, setShowContentModal] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [newContent, setNewContent] = useState({
    title: '',
    disasterType: 'Earthquake',
    content: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (storedUser && token) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role !== 'admin') {
        navigate('/login');
        return;
      }
      setUser(parsedUser);
      fetchAllData(token);
    } else {
      navigate('/login');
    }

    const socket = io(SOCKET_URL);

    socket.on('new_volunteer', (newVolunteer) => {
      setVolunteersList(prev => [newVolunteer, ...prev]);
    });

    socket.on('volunteer_updated', (updatedVolunteer) => {
      setVolunteersList(prev => prev.map(v => v._id === updatedVolunteer._id ? updatedVolunteer : v));
    });

    return () => socket.disconnect();
  }, [navigate]);

  const fetchAllData = async (token) => {
    setLoading(true);
    try {
      const config = {
        headers: { 'x-auth-token': token }
      };

      const [statsRes, usersRes, volunteersRes, reliefRes, alertsRes, incidentsRes, contentRes, donationsRes] = await Promise.all([
        axios.get(`${API_URL}/admin/stats`, config),
        axios.get(`${API_URL}/admin/users`, config),
        axios.get(`${API_URL}/admin/volunteers`, config),
        axios.get(`${API_URL}/admin/relief`, config),
        axios.get(`${API_URL}/alerts`),
        axios.get(`${API_URL}/incidents`),
        axios.get(`${API_URL}/disaster-content`),
        axios.get(`${API_URL}/admin/donations`, config)
      ]);

      setDashboardStats(statsRes.data);
      setUsersList(usersRes.data);
      setVolunteersList(volunteersRes.data);
      setReliefList(reliefRes.data);
      setAlertsList(alertsRes.data);
      setIncidentsList(incidentsRes.data);
      setDisasterContentList(contentRes.data);
      setDonationsList(donationsRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      // Determine image based on type
      let image = '/images/disaster1.jpg';
      if (newAlert.type === 'Flood') image = '/images/disaster2.jpg';
      else if (newAlert.type === 'Cyclone') image = '/images/disaster3.jpg';
      else if (newAlert.type === 'Fire') image = '/images/disaster4.jpg';
      else if (newAlert.type === 'Earthquake') image = '/images/disaster1.jpg';

      await axios.post(`${API_URL}/admin/broadcast-alert`, { ...newAlert, image }, config);
      setShowAlertModal(false);
      setNewAlert({ title: '', location: '', severity: 'medium', type: 'Flood', description: '' });
      fetchAllData(token);
      alert('Alert created and broadcasted successfully!');
    } catch (err) {
      console.error('Error creating alert:', err);
      alert('Failed to create alert');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };
      await axios.post(`${API_URL}/admin/users`, newUser, config);
      setShowUserModal(false);
      setNewUser({ name: '', email: '', password: '', role: 'citizen' });
      fetchAllData(token);
      alert('User created successfully!');
    } catch (err) {
      console.error('Error creating user:', err);
      alert('Failed to create user');
    }
  };

  const handleUpdateVolunteerStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/admin/volunteer-status/${id}`, { status }, {
        headers: { 'x-auth-token': token }
      });
      fetchAllData(token);
    } catch (err) {
      console.error('Error updating volunteer status:', err);
    }
  };

  const handleUpdateReliefStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/admin/relief-status/${id}`, { status }, {
        headers: { 'x-auth-token': token }
      });
      fetchAllData(token);
    } catch (err) {
      console.error('Error updating relief status:', err);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/admin/user/${id}`, {
        headers: { 'x-auth-token': token }
      });
      fetchAllData(token);
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleDeleteAlert = async (id) => {
    if (!window.confirm('Are you sure you want to delete this alert?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/admin/alert/${id}`, {
        headers: { 'x-auth-token': token }
      });
      fetchAllData(token);
    } catch (err) {
      console.error('Error deleting alert:', err);
    }
  };

  const handleAssignVolunteers = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/incidents/${selectedIncident}/assign`, {
        volunteerIds: selectedVolunteers
      }, {
        headers: { 'x-auth-token': token }
      });
      setShowAssignModal(false);
      setSelectedIncident(null);
      setSelectedVolunteers([]);
      fetchAllData(token);
      alert('Volunteers assigned successfully!');
    } catch (err) {
      console.error('Error assigning volunteers:', err);
    }
  };

  const openAssignModal = (incidentId) => {
    setSelectedIncident(incidentId);
    setSelectedVolunteers([]); // Reset selection
    setShowAssignModal(true);
  };

  const toggleVolunteerSelection = (volunteerId) => {
    setSelectedVolunteers(prev =>
      prev.includes(volunteerId)
        ? prev.filter(id => id !== volunteerId)
        : [...prev, volunteerId]
    );
  };

  const handleUpdateIncidentStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/incidents/${id}/status`, { status }, {
        headers: { 'x-auth-token': token }
      });
      fetchAllData(token);
    } catch (err) {
      console.error('Error updating incident status:', err);
    }
  };

  const handleDeleteIncident = async (id) => {
    if (!window.confirm('Are you sure you want to delete this incident report?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/incidents/${id}`, {
        headers: { 'x-auth-token': token }
      });
      fetchAllData(token);
    } catch (err) {
      console.error('Error deleting incident:', err);
    }
  };

  // Disaster Content Handlers
  const handleSaveContent = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      if (editingContent) {
        // Update existing
        await axios.put(`${API_URL}/disaster-content/${editingContent._id}`, newContent, config);
        alert('Content updated successfully!');
      } else {
        // Create new
        await axios.post(`${API_URL}/disaster-content`, newContent, config);
        alert('Content created successfully!');
      }

      setShowContentModal(false);
      setEditingContent(null);
      setNewContent({ title: '', disasterType: 'Earthquake', content: '' }); // Reset form
      fetchAllData(token);
    } catch (err) {
      console.error('Error saving content:', err);
      alert('Failed to save content');
    }
  };

  const handleDeleteContent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this content?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/disaster-content/${id}`, {
        headers: { 'x-auth-token': token }
      });
      fetchAllData(token);
    } catch (err) {
      console.error('Error deleting content:', err);
    }
  };

  const openContentModal = (content = null) => {
    if (content) {
      setEditingContent(content);
      setNewContent({
        title: content.title,
        disasterType: content.disasterType,
        content: content.content
      });
    } else {
      setEditingContent(null);
      setNewContent({ title: '', disasterType: 'Earthquake', content: '' });
    }
    setShowContentModal(true);
  };


  // Use real data with fallback
  const stats = dashboardStats || {
    totalUsers: 0,
    totalVolunteers: 0,
    activeAlerts: 0,
    reliefRequests: 0,
    donations: 0,
    forumPosts: 0
  };

  // Debug logging
  // console.log('Volunteers List:', volunteersList);

  const recentUsers = usersList.slice(0, 5);
  const volunteerApplications = volunteersList.filter(v => ['Pending', 'pending'].includes(v.status));
  const reliefRequests = reliefList;
  const activeAlerts = alertsList;

  const forumReports = [];

  const formatCurrency = (amount) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)} Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
    return `₹${amount.toLocaleString()}`;
  };

  if (!user) return null;

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className="dashboard-sidebar admin">
        <div className="sidebar-header">
          <div className="user-avatar admin">
            {user.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="user-info">
            <h3>{user.name || 'Admin User'}</h3>
            <span className="role-badge admin">Administrator</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-label">Main</span>
            <button
              className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <FiTrendingUp /> Dashboard
            </button>
            <button
              className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              <FiBarChart2 /> Analytics
            </button>
          </div>

          <div className="nav-section">
            <span className="nav-label">Management</span>
            <button
              className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <FiUsers /> Users
            </button>
            <button
              className={`nav-item ${activeTab === 'volunteers' ? 'active' : ''}`}
              onClick={() => setActiveTab('volunteers')}
            >
              <FiHeart /> Volunteers
            </button>
            <button
              className={`nav-item ${activeTab === 'alerts' ? 'active' : ''}`}
              onClick={() => setActiveTab('alerts')}
            >
              <FiAlertCircle /> Alerts
            </button>
            <button
              className={`nav-item ${activeTab === 'relief' ? 'active' : ''}`}
              onClick={() => setActiveTab('relief')}
            >
              <FiFileText /> Relief Requests
            </button>
            <button
              className={`nav-item ${activeTab === 'incidents' ? 'active' : ''}`}
              onClick={() => setActiveTab('incidents')}
            >
              <FiAlertTriangle /> Incidents
            </button>
            <button
              className={`nav-item ${activeTab === 'donations' ? 'active' : ''}`}
              onClick={() => setActiveTab('donations')}
            >
              <FiTrendingUp /> Donations
            </button>
          </div>

          <div className="nav-section">
            <span className="nav-label">Content</span>
            <button
              className={`nav-item ${activeTab === 'content' ? 'active' : ''}`}
              onClick={() => setActiveTab('content')}
            >
              <FiDatabase /> Disasters
            </button>
            <button
              className={`nav-item ${activeTab === 'forum' ? 'active' : ''}`}
              onClick={() => setActiveTab('forum')}
            >
              <FiMessageSquare /> Forum
            </button>
          </div>

          <div className="nav-section">
            <span className="nav-label">System</span>
            <button
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <FiSettings /> Settings
            </button>
          </div>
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
        <header className="dashboard-header admin">
          <div className="header-content">
            <h1>Admin Dashboard</h1>
            <p>Manage your disaster management platform</p>
          </div>
          <div className="header-actions">
            <button className="btn-notification">
              <FiBell />
              <span className="notification-badge">5</span>
            </button>
            <button className="btn-admin-action logout-header" onClick={handleLogout} style={{ marginLeft: '10px', background: '#dc2626' }}>
              <FiLogOut /> Logout
            </button>
            <button className="btn-admin-action" onClick={() => setShowAlertModal(true)}>
              <FiPlus /> Create Alert
            </button>
          </div>
        </header>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="tab-content">
            {/* Stats Grid */}
            <div className="stats-grid admin">
              <div className="stat-card admin users">
                <div className="stat-icon"><FiUsers /></div>
                <div className="stat-content">
                  <h3>{stats.totalUsers.toLocaleString()}</h3>
                  <p>Total Users</p>
                  <span className="stat-change positive">+12% this month</span>
                </div>
              </div>
              <div className="stat-card admin volunteers">
                <div className="stat-icon"><FiHeart /></div>
                <div className="stat-content">
                  <h3>{stats.totalVolunteers.toLocaleString()}</h3>
                  <p>Active Volunteers</p>
                  <span className="stat-change positive">+8% this month</span>
                </div>
              </div>
              <div className="stat-card admin alerts">
                <div className="stat-icon"><FiAlertCircle /></div>
                <div className="stat-content">
                  <h3>{stats.activeAlerts}</h3>
                  <p>Active Alerts</p>
                  <span className="stat-change negative">+3 today</span>
                </div>
              </div>
              <div className="stat-card admin relief">
                <div className="stat-icon"><FiFileText /></div>
                <div className="stat-content">
                  <h3>{stats.reliefRequests}</h3>
                  <p>Relief Requests</p>
                  <span className="stat-change">Awaiting Action</span>
                </div>
              </div>
              <div className="stat-card admin donations">
                <div className="stat-icon"><FiTrendingUp /></div>
                <div className="stat-content">
                  <h3>{formatCurrency(stats.donations)}</h3>
                  <p>Total Donations</p>
                  <span className="stat-change positive">+25% this month</span>
                </div>
              </div>
              <div className="stat-card admin forum">
                <div className="stat-icon"><FiMessageSquare /></div>
                <div className="stat-content">
                  <h3>{stats.forumPosts.toLocaleString()}</h3>
                  <p>Forum Posts</p>
                  <span className="stat-change positive">+156 this week</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="content-section">
              <h2>Quick Actions</h2>
              <div className="admin-quick-actions">
                <button className="action-btn" onClick={() => setShowAlertModal(true)}><FiPlus /> Create Alert</button>
                <button className="action-btn" onClick={() => { setActiveTab('users'); setShowUserModal(true); }}><FiUsers /> Add User</button>
                <button className="action-btn" onClick={() => setActiveTab('content')}><FiFileText /> Add Disaster Info</button>
                <button className="action-btn" onClick={() => setActiveTab('settings')}><FiMap /> Update Resources</button>
                <button className="action-btn" onClick={() => alert('Data export feature coming soon!')}><FiDatabase /> Export Data</button>
              </div>
            </div>

            {/* Recent Activity Grid */}
            <div className="admin-grid">
              {/* Recent Users */}
              <div className="content-section">
                <div className="section-header">
                  <h2><FiUsers /> Recent Users</h2>
                  <button className="view-all" onClick={() => setActiveTab('users')}>View All</button>
                </div>
                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUsers.slice(0, 4).map(user => (
                        <tr key={user._id}>
                          <td>
                            <div className="user-cell">
                              <div className="user-avatar-small">{user.name.charAt(0)}</div>
                              <div>
                                <span className="user-name">{user.name}</span>
                                <span className="user-email">{user.email}</span>
                              </div>
                            </div>
                          </td>
                          <td><span className={`role-tag ${user.role}`}>{user.role}</span></td>
                          <td><span className={`status-tag active`}>Active</span></td>
                          <td>{new Date(user.date).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Active Alerts */}
              <div className="content-section">
                <div className="section-header">
                  <h2><FiAlertCircle /> Active Alerts</h2>
                  <button className="view-all" onClick={() => setActiveTab('alerts')}>View All</button>
                </div>
                <div className="alerts-list admin">
                  {activeAlerts.map(alert => (
                    <div key={alert._id} className={`alert-item admin ${alert.severity}`}>
                      <div className="alert-content">
                        <h4>{alert.title}</h4>
                        <p>{new Date(alert.date).toLocaleDateString()}</p>
                      </div>
                      <span className={`severity-badge ${alert.severity}`}>{alert.severity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pending Approvals */}
            <div className="content-section">
              <h2><FiActivity /> Pending Approvals</h2>
              <div className="pending-grid">
                <div className="pending-card">
                  <div className="pending-icon volunteers"><FiHeart /></div>
                  <div className="pending-info">
                    <h4>Volunteer Applications</h4>
                    <p>{volunteerApplications.length} pending</p>
                  </div>
                  <button className="btn-review" onClick={() => setActiveTab('volunteers')}>Review</button>
                </div>
                <div className="pending-card">
                  <div className="pending-icon relief"><FiFileText /></div>
                  <div className="pending-info">
                    <h4>Relief Requests</h4>
                    <p>{reliefRequests.filter(r => r.status.toLowerCase() === 'pending').length} pending</p>
                  </div>
                  <button className="btn-review" onClick={() => setActiveTab('relief')}>Review</button>
                </div>
                <div className="pending-card">
                  <div className="pending-icon forum"><FiMessageSquare /></div>
                  <div className="pending-info">
                    <h4>Reported Posts</h4>
                    <p>{forumReports.length} pending</p>
                  </div>
                  <button className="btn-review" onClick={() => setActiveTab('forum')}>Review</button>
                </div>
                <div className="pending-card">
                  <div className="pending-icon incidents"><FiAlertTriangle /></div>
                  <div className="pending-info">
                    <h4>Reported Incidents</h4>
                    <p>{incidentsList.filter(i => i.status === 'Pending').length} pending</p>
                  </div>
                  <button className="btn-review" onClick={() => setActiveTab('incidents')}>Review</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="tab-content">
            <div className="content-section">
              <div className="section-header">
                <h2><FiUsers /> User Management</h2>
                <button className="btn-add" onClick={() => setShowUserModal(true)}><FiPlus /> Add User</button>
              </div>

              <div className="filter-bar">
                <input type="text" placeholder="Search users..." className="search-input" />
                <select className="filter-select">
                  <option>All Roles</option>
                  <option>Citizens</option>
                  <option>Volunteers</option>
                  <option>Admins</option>
                </select>
                <select className="filter-select">
                  <option>All Status</option>
                  <option>Active</option>
                  <option>Pending</option>
                  <option>Inactive</option>
                </select>
              </div>

              <div className="admin-table-container">
                <table className="admin-table full">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map(user => (
                      <tr key={user._id}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar-small">{user.name.charAt(0)}</div>
                            <span className="user-name">{user.name}</span>
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td><span className={`role-tag ${user.role}`}>{user.role}</span></td>
                        <td><span className={`status-tag active`}>Active</span></td>
                        <td>{new Date(user.date).toLocaleDateString()}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="icon-btn view"><FiEye /></button>
                            <button className="icon-btn edit"><FiEdit /></button>
                            <button className="icon-btn delete" onClick={() => handleDeleteUser(user._id)}><FiTrash2 /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Volunteers Tab */}
        {activeTab === 'volunteers' && (
          <div className="tab-content">
            <div className="content-section">
              <h2><FiHeart /> Volunteer Applications</h2>
              <p className="section-desc">Review and approve pending volunteer applications</p>

              <div className="applications-list">
                {volunteerApplications.map(app => (
                  <div key={app._id} className="application-card">
                    <div className="applicant-info">
                      <div className="applicant-avatar">{app.name?.charAt(0) || 'V'}</div>
                      <div>
                        <h4>{app.name}</h4>
                        <p>{app.email}</p>
                        <p><FiMap /> {app.location?.city}, {app.location?.state}</p>
                      </div>
                    </div>
                    <div className="applicant-skills">
                      <span className="skills-label">Skills:</span>
                      <div className="skills-tags">
                        {app.skills?.map(skill => (
                          <span key={skill} className="skill-tag">{skill}</span>
                        ))}
                      </div>
                    </div>
                    <div className="application-actions">
                      <button className="btn-approve" onClick={() => handleUpdateVolunteerStatus(app._id, 'Approved')}><FiCheck /> Approve</button>
                      <button className="btn-reject" onClick={() => handleUpdateVolunteerStatus(app._id, 'Rejected')}><FiX /> Reject</button>
                      <button className="btn-view"><FiEye /> View Details</button>
                    </div>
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
              <div className="section-header">
                <h2><FiAlertCircle /> Alert Management</h2>
                <button className="btn-add"><FiPlus /> Create Alert</button>
              </div>

              <div className="admin-table-container">
                <table className="admin-table full">
                  <thead>
                    <tr>
                      <th>Alert</th>
                      <th>Type</th>
                      <th>Severity</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeAlerts.map(alert => (
                      <tr key={alert._id}>
                        <td>{alert.title}</td>
                        <td><span className={`type-tag ${alert.type}`}>{alert.type}</span></td>
                        <td><span className={`severity-badge ${alert.severity}`}>{alert.severity}</span></td>
                        <td>{new Date(alert.date).toLocaleDateString()}</td>
                        <td><span className={`status-tag ${alert.status}`}>{alert.status || 'Active'}</span></td>
                        <td>
                          <div className="action-buttons">
                            <button className="icon-btn edit"><FiEdit /></button>
                            <button className="icon-btn delete" onClick={() => handleDeleteAlert(alert._id)}><FiTrash2 /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Relief Tab */}
        {activeTab === 'relief' && (
          <div className="tab-content">
            <div className="content-section">
              <div className="section-header">
                <h2><FiFileText /> Relief Requests</h2>
                <div className="filter-tabs">
                  <button className="filter-tab active">All</button>
                  <button className="filter-tab">Pending</button>
                  <button className="filter-tab">Approved</button>
                  <button className="filter-tab">Delivered</button>
                </div>
              </div>

              <div className="admin-table-container">
                <table className="admin-table full">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Location</th>
                      <th>Requester</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reliefRequests.map(request => (
                      <tr key={request._id}>
                        <td>{request.type}</td>
                        <td>{request.location?.address || 'N/A'}</td>
                        <td>{request.userId?.name || 'Unknown'}</td>
                        <td><span className={`priority-badge medium`}>Medium</span></td>
                        <td><span className={`status-tag ${request.status.toLowerCase()}`}>{request.status}</span></td>
                        <td>
                          <div className="action-buttons">
                            {request.status.toLowerCase() === 'pending' && (
                              <>
                                <button className="icon-btn approve" onClick={() => handleUpdateReliefStatus(request._id, 'In Progress')}><FiCheck /></button>
                                <button className="icon-btn reject" onClick={() => handleUpdateReliefStatus(request._id, 'Rejected')}><FiX /></button>
                              </>
                            )}
                            <button className="icon-btn view"><FiEye /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}



        {/* Incidents Tab */}
        {
          activeTab === 'incidents' && (
            <div className="tab-content">
              <div className="content-section">
                <div className="section-header">
                  <h2><FiAlertTriangle /> Incident Reports</h2>
                  <div className="filter-tabs">
                    <button className="filter-tab active">All</button>
                    <button className="filter-tab">Pending</button>
                    <button className="filter-tab">Verified</button>
                  </div>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table full">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Location</th>
                        <th>Severity</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incidentsList.map(incident => (
                        <tr key={incident._id}>
                          <td><span className={`type-tag ${incident.type}`}>{incident.type}</span></td>
                          <td>{incident.location}</td>
                          <td><span className={`severity-badge ${incident.severity.toLowerCase()}`}>{incident.severity}</span></td>
                          <td>{incident.description.substring(0, 50)}...</td>
                          <td><span className={`status-tag ${incident.status.toLowerCase()}`}>{incident.status}</span></td>
                          <td>
                            <div className="action-buttons">
                              {incident.status === 'Pending' && (
                                <>
                                  <button className="icon-btn approve" title="Verify" onClick={() => handleUpdateIncidentStatus(incident._id, 'Verified')}><FiCheck /></button>
                                  <button className="icon-btn reject" title="Reject" onClick={() => handleUpdateIncidentStatus(incident._id, 'Rejected')}><FiX /></button>
                                </>
                              )}
                              {incident.status === 'Verified' && (
                                <>
                                  <button className="icon-btn approve" title="Assign Volunteers" onClick={() => openAssignModal(incident._id)}><FiUsers /></button>
                                  <button className="icon-btn approve" title="Resolve" onClick={() => handleUpdateIncidentStatus(incident._id, 'Resolved')}><FiCheckCircle /></button>
                                </>
                              )}
                              <button className="icon-btn delete" onClick={() => handleDeleteIncident(incident._id)}><FiTrash2 /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        }


        {/* Donations Tab */}
        {
          activeTab === 'donations' && (
            <div className="tab-content">
              <div className="content-section">
                <div className="section-header">
                  <h2><FiTrendingUp /> Donation History</h2>
                  <div className="filter-tabs">
                    <button className="filter-tab active">All</button>
                    <button className="filter-tab">Money</button>
                    <button className="filter-tab">Items</button>
                  </div>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table full">
                    <thead>
                      <tr>
                        <th>Transaction ID</th>
                        <th>Donor</th>
                        <th>Type</th>
                        <th>Amount / Items</th>
                        <th>Date</th>
                        <th>Method</th>
                      </tr>
                    </thead>
                    <tbody>
                      {donationsList.map(donation => (
                        <tr key={donation._id}>
                          <td><span className="id-tag">{donation.transactionId || 'N/A'}</span></td>
                          <td>
                            <div className="user-cell">
                              <div className="user-avatar-small" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                                {donation.donorId?.name?.charAt(0) || 'D'}
                              </div>
                              <div>
                                <span className="user-name">{donation.donorId?.name || 'Anonymous'}</span>
                                <span className="user-email">{donation.donorId?.email}</span>
                              </div>
                            </div>
                          </td>
                          <td><span className={`type-tag ${donation.type === 'money' ? 'success' : 'info'}`}>{donation.type}</span></td>
                          <td>
                            {donation.type === 'money' ? (
                              <span style={{ fontWeight: 'bold', color: '#16a34a' }}>{formatCurrency(donation.amount)}</span>
                            ) : (
                              <span>{donation.items?.length || 0} items ({donation.items?.map(i => i.name).join(', ').substring(0, 30)}...)</span>
                            )}
                          </td>
                          <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                          <td>{donation.deliveryMethod || 'Online'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        }

        {/* Content Tab */}
        {
          activeTab === 'content' && (
            <div className="tab-content">
              <div className="content-section">
                <div className="section-header">
                  <h2><FiDatabase /> Disaster Content Management</h2>
                  <button className="btn-add" onClick={() => openContentModal()}><FiPlus /> Add Disaster Info</button>
                </div>

                <div className="content-cards-grid">
                  {disasterContentList.length === 0 ? (
                    <p>No disaster content found. Add some to help citizens prepare!</p>
                  ) : (
                    disasterContentList.map(item => (
                      <div key={item._id} className="content-card">
                        <h4>{item.title}</h4>
                        <div className="content-meta">
                          <span className={`type-tag ${item.disasterType}`}>{item.disasterType}</span>
                          <small>Updated: {new Date(item.createdAt).toLocaleDateString()}</small>
                        </div>
                        <p className="content-preview">{item.content.substring(0, 100)}...</p>
                        <div className="content-actions">
                          <button className="btn-edit" onClick={() => openContentModal(item)}><FiEdit /> Edit</button>
                          <button className="btn-remove" onClick={() => handleDeleteContent(item._id)}><FiTrash2 /> Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )
        }

        {/* Forum Tab */}
        {
          activeTab === 'forum' && (
            <div className="tab-content">
              <div className="content-section">
                <h2><FiMessageSquare /> Reported Posts</h2>
                <p className="section-desc">Review and moderate reported forum content</p>

                <div className="reports-list">
                  {forumReports.map(report => (
                    <div key={report.id} className="report-card">
                      <div className="report-info">
                        <h4>{report.post}</h4>
                        <p>Reported by: {report.reporter} • {report.date}</p>
                        <span className="report-reason">{report.reason}</span>
                      </div>
                      <div className="report-actions">
                        <button className="btn-remove"><FiTrash2 /> Remove Post</button>
                        <button className="btn-dismiss"><FiX /> Dismiss</button>
                        <button className="btn-view"><FiEye /> View</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        }

        {/* Analytics Tab */}
        {
          activeTab === 'analytics' && (
            <div className="tab-content">
              <div className="content-section">
                <h2><FiBarChart2 /> Platform Analytics</h2>

                <div className="analytics-grid">
                  <div className="analytics-card">
                    <h4>User Growth</h4>
                    <div className="chart-placeholder">
                      <FiTrendingUp />
                      <p>Chart showing user growth over time</p>
                    </div>
                  </div>
                  <div className="analytics-card">
                    <h4>Volunteer Activity</h4>
                    <div className="chart-placeholder">
                      <FiActivity />
                      <p>Chart showing volunteer activity</p>
                    </div>
                  </div>
                  <div className="analytics-card">
                    <h4>Relief Distribution</h4>
                    <div className="chart-placeholder">
                      <FiPieChart />
                      <p>Chart showing relief distribution by type</p>
                    </div>
                  </div>
                  <div className="analytics-card">
                    <h4>Geographic Coverage</h4>
                    <div className="chart-placeholder">
                      <FiMap />
                      <p>Map showing geographic coverage</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        }

        {/* Settings Tab */}
        {
          activeTab === 'settings' && (
            <div className="tab-content">
              <div className="content-section">
                <h2><FiSettings /> System Settings</h2>
                <div className="settings-grid">
                  <div className="settings-card">
                    <h4><FiShield /> Security</h4>
                    <ul>
                      <li>Two-factor authentication</li>
                      <li>Password policies</li>
                      <li>Session management</li>
                    </ul>
                    <button className="btn-configure">Configure</button>
                  </div>
                  <div className="settings-card">
                    <h4><FiBell /> Notifications</h4>
                    <ul>
                      <li>Email notifications</li>
                      <li>SMS alerts</li>
                      <li>Push notifications</li>
                    </ul>
                    <button className="btn-configure">Configure</button>
                  </div>
                  <div className="settings-card">
                    <h4><FiDatabase /> Backup</h4>
                    <ul>
                      <li>Automated backups</li>
                      <li>Data export</li>
                      <li>Restore options</li>
                    </ul>
                    <button className="btn-configure">Configure</button>
                  </div>
                </div>
              </div>
            </div>
          )
        }
      </main >

      {/* Create Alert Modal */}
      {
        showAlertModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Create Broadcast Alert</h2>
                <button className="close-modal" onClick={() => setShowAlertModal(false)}><FiX /></button>
              </div>
              <form onSubmit={handleCreateAlert} className="modal-form">
                <div className="form-group">
                  <label>Alert Title</label>
                  <input
                    type="text"
                    value={newAlert.title}
                    onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                    placeholder="e.g., Heavy Rainfall Alert"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={newAlert.location}
                    onChange={(e) => setNewAlert({ ...newAlert, location: e.target.value })}
                    placeholder="e.g., Mumbai, Maharashtra"
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Type</label>
                    <select
                      value={newAlert.type}
                      onChange={(e) => setNewAlert({ ...newAlert, type: e.target.value })}
                    >
                      <option value="Flood">Flood</option>
                      <option value="Cyclone">Cyclone</option>
                      <option value="Earthquake">Earthquake</option>
                      <option value="Fire">Fire</option>
                      <option value="Tsunami">Tsunami</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Severity</label>
                    <select
                      value={newAlert.severity}
                      onChange={(e) => setNewAlert({ ...newAlert, severity: e.target.value })}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={newAlert.description}
                    onChange={(e) => setNewAlert({ ...newAlert, description: e.target.value })}
                    rows="4"
                    placeholder="Detailed description of the alert..."
                    required
                  ></textarea>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setShowAlertModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Broadcast Alert</button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {/* Create User Modal */}
      {
        showUserModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Add New User</h2>
                <button className="close-modal" onClick={() => setShowUserModal(false)}><FiX /></button>
              </div>
              <form onSubmit={handleCreateUser} className="modal-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    required
                    minLength="6"
                  />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  >
                    <option value="citizen">Citizen</option>
                    <option value="volunteer">Volunteer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setShowUserModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Create User</button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {/* Disaster Content Modal */}
      {
        showContentModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>{editingContent ? 'Edit Disaster Info' : 'Add Disaster Info'}</h2>
                <button className="close-modal" onClick={() => setShowContentModal(false)}><FiX /></button>
              </div>
              <form onSubmit={handleSaveContent} className="modal-form">
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={newContent.title}
                    onChange={(e) => setNewContent({ ...newContent, title: e.target.value })}
                    required
                    placeholder="e.g. Earthquake Safety Guide"
                  />
                </div>
                <div className="form-group">
                  <label>Disaster Type</label>
                  <select
                    value={newContent.disasterType}
                    onChange={(e) => setNewContent({ ...newContent, disasterType: e.target.value })}
                  >
                    <option value="Earthquake">Earthquake</option>
                    <option value="Flood">Flood</option>
                    <option value="Fire">Fire</option>
                    <option value="Cyclone">Cyclone</option>
                    <option value="Tsunami">Tsunami</option>
                    <option value="Drought">Drought</option>
                    <option value="Landslide">Landslide</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Content / Instructions</label>
                  <textarea
                    value={newContent.content}
                    onChange={(e) => setNewContent({ ...newContent, content: e.target.value })}
                    rows="8"
                    placeholder="Enter detailed safety instructions, tips, and guidelines..."
                    required
                  ></textarea>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setShowContentModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">{editingContent ? 'Update' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {/* Assign Volunteers Modal */}
      {
        showAssignModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Assign Volunteers</h2>
                <button className="close-modal" onClick={() => setShowAssignModal(false)}><FiX /></button>
              </div>
              <div className="modal-body">
                <p>Select volunteers to assign to this incident:</p>
                <div className="volunteers-selection-list">
                  {volunteersList.filter(v => v.status === 'Approved').length === 0 ? (
                    <p>No available volunteers found.</p>
                  ) : (
                    volunteersList.filter(v => v.status === 'Approved').map(vol => (
                      <div key={vol._id} className={`volunteer-select-item ${selectedVolunteers.includes(vol._id) ? 'selected' : ''}`} onClick={() => toggleVolunteerSelection(vol._id)}>
                        <input
                          type="checkbox"
                          checked={selectedVolunteers.includes(vol._id)}
                          readOnly
                        />
                        <div className="vol-info">
                          <h4>{vol.name}</h4>
                          <p>{vol.email}</p>
                        </div>
                        <span className="skill-count">{vol.skills?.length || 0} skills</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={() => setShowAssignModal(false)}>Cancel</button>
                <button className="btn-submit" onClick={handleAssignVolunteers} disabled={selectedVolunteers.length === 0}>
                  Assign Selected ({selectedVolunteers.length})
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default AdminDashboard;
