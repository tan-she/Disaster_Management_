import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiHome, FiMenu, FiX, FiHeart } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const Layout = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, logout, getDashboardRoute } = useAuth();

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <div className="App">
      {/* Top Navigation Bar */}
      <nav className="navbar">


        {/* Main Navigation */}
        <div className="navbar-main">
          <div className="container">
            <div className="navbar-content">
              <Link to="/" className="navbar-brand">
                <div className="logo">🌍</div>
                <span>Disaster Management</span>
              </Link>

              <button className="mobile-menu-btn" onClick={toggleMenu}>
                {menuOpen ? <FiX /> : <FiMenu />}
              </button>

              <ul className={`navbar-nav ${menuOpen ? 'active' : ''}`}>
                <li>
                  <Link to="/" className="nav-link" onClick={() => setMenuOpen(false)}>
                    <FiHome /> Home
                  </Link>
                </li>
                <li>
                  <Link to="/disasters" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Disasters
                  </Link>
                </li>
                <li>
                  <Link to="/relief" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Relief
                  </Link>
                </li>
                <li>
                  <Link to="/alerts" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Alerts
                  </Link>
                </li>
                <li>
                  <Link to="/resources" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Resources
                  </Link>
                </li>
                <li>
                  <Link to="/volunteers" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Volunteers
                  </Link>
                </li>
                <li>
                  <Link to="/forum" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Forum
                  </Link>
                </li>
                {isAuthenticated() ? (
                  <>
                    <li>
                      <Link to={getDashboardRoute()} className="nav-link" onClick={() => setMenuOpen(false)}>
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <button
                        className="nav-link logout-nav-btn"
                        onClick={() => {
                          logout();
                          setMenuOpen(false);
                          navigate('/login');
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
                      >
                        Logout
                      </button>
                    </li>
                  </>
                ) : (
                  <li>
                    <Link to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                      Login
                    </Link>
                  </li>
                )}
                <li>
                  <Link to="/relief" className="donate-btn" onClick={() => setMenuOpen(false)}>
                    <FiHeart /> Donate
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>Regions</h3>
              <ul>
                <li><a href="#africa">Africa</a></li>
                <li><a href="#americas">Americas</a></li>
                <li><a href="#asia">Asia</a></li>
                <li><a href="#europe">Europe</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h3>About Us</h3>
              <ul>
                <li><a href="#careers">Careers</a></li>
                <li><a href="#contact">Contact Us</a></li>
                <li><a href="#about">About</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h3>Resources</h3>
              <ul>
                <li><Link to="/disasters">Disaster Info</Link></li>
                <li><Link to="/checklist">Preparedness</Link></li>
                <li><Link to="/quiz">Quiz</Link></li>
                <li><Link to="/resources">Emergency Resources</Link></li>
              </ul>
            </div>
            <div className="footer-section">
              <h3>Get Involved</h3>
              <ul>
                <li><Link to="/volunteers">Volunteer</Link></li>
                <li><Link to="/relief">Donate</Link></li>
                <li><Link to="/report">Report Incident</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2025 Disaster Management System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

