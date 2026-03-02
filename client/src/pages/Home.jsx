import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiArrowRight, FiAlertCircle, FiTrendingUp, FiCheckCircle, FiActivity } from 'react-icons/fi';
import io from 'socket.io-client';
import LiveStats from '../components/LiveStats';
import './Home.css';

const SOCKET_URL = 'http://localhost:5001';
const API_URL = 'http://localhost:5001/api';

const Home = () => {
  // Disaster images for hero slideshow
  const disasterImages = [
    '/images/disaster1.jpg',
    '/images/disaster2.jpg',
    '/images/disaster3.jpg',
    '/images/disaster4.jpg',
    '/images/disaster5.jpg'
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Rotate images every 1 second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % disasterImages.length);
    }, 1000);

    return () => clearInterval(interval);
  }, [disasterImages.length]);

  const [latestNews, setLatestNews] = useState([
    {
      id: 1,
      date: '16 December 2025',
      type: 'News Release',
      title: 'New disaster preparedness guidelines released for earthquake-prone regions',
      image: '/images/disaster1.jpg',
      category: 'Earthquake'
    },
    {
      id: 2,
      date: '15 December 2025',
      type: 'News Release',
      title: 'Flood warning systems upgraded across coastal areas',
      image: '/images/disaster2.jpg',
      category: 'Flood'
    },
    {
      id: 3,
      date: '14 December 2025',
      type: 'Statement',
      title: 'Cyclone preparedness measures save thousands of lives',
      image: '/images/disaster3.jpg',
      category: 'Cyclone'
    },
    {
      id: 4,
      date: '13 December 2025',
      type: 'News Release',
      title: 'Fire safety awareness campaign launched nationwide',
      image: '/images/disaster4.jpg',
      category: 'Fire'
    }
  ]);

  const [emergencies, setEmergencies] = useState([]);

  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
      console.log('Connected to socket server');
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from socket server');
      setSocketConnected(false);
    });

    // Fetch active alerts
    const fetchAlerts = async () => {
      try {
        const res = await axios.get(`${API_URL}/alerts`);
        setEmergencies(res.data.slice(0, 4));
      } catch (err) {
        console.error("Error fetching alerts:", err);
      }
    };
    fetchAlerts();

    // Listen for real-time updates
    socket.on('new_alert', (data) => {
      setEmergencies(prev => [data, ...prev].slice(0, 4));
    });

    socket.on('delete_alert', (id) => {
      setEmergencies(prev => prev.filter(alert => alert._id !== id));
    });

    socket.on('new_news', (data) => {
      setLatestNews(prev => [data, ...prev.slice(0, 3)]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="home">
      {/* Hero Banner */}
      <div
        className="hero-banner"
        style={{
          backgroundImage: `url(${disasterImages[currentImageIndex]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Disaster Management & Preparedness</h1>
          <p>Empowering communities with knowledge and resources to prepare for, respond to, and recover from disasters</p>
          <div className="hero-actions">
            <Link to="/disasters" className="hero-btn">
              Learn More
            </Link>
            {socketConnected && (
              <span className="live-badge">
                <span className="pulse"></span>
                {socketConnected ? 'Live System Active' : 'Connecting...'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        {/* Live Statistics */}
        <LiveStats />

        {/* Latest News Section */}
        <section className="section">
          <div className="section-header">
            <h2>Latest News</h2>
            <Link to="/disasters" className="view-all">
              All <FiArrowRight />
            </Link>
          </div>
          <div className="card-grid">
            {latestNews.map((news) => (
              <div key={news.id} className="card">
                <div className="card-image-container">
                  <img src={news.image} alt={news.title} className="card-img" />
                </div>
                <div className="card-body">
                  <div className="card-date">{news.date} | {news.type}</div>
                  <h3 className="card-title">{news.title}</h3>
                  <span className="badge">{news.category}</span>
                  <Link to={`/disasters/${news.category.toLowerCase()}`} className="read-more">
                    Read more →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Latest on Emergencies */}
        <section className="section">
          <div className="section-header">
            <h2>Latest on Emergencies</h2>
            <Link to="/alerts" className="view-all">
              All <FiArrowRight />
            </Link>
          </div>
          <div className="card-grid">
            {emergencies.map((emergency) => (
              <div key={emergency.id} className="card emergency-card">
                <div className="card-image-container">
                  <img src={emergency.image} alt={emergency.title} className="card-img" />
                </div>
                <div className="card-body">
                  <h3 className="card-title">{emergency.title}</h3>
                  <p className="card-text">{emergency.location}</p>
                  <span className={`status-badge ${emergency.status?.toLowerCase() || 'active'}`}>
                    {emergency.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="section">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="quick-actions">
            <Link to="/checklist" className="action-card">
              <div className="action-icon">✓</div>
              <h3>Preparedness Checklist</h3>
              <p>Create your personalized emergency checklist</p>
            </Link>
            <Link to="/quiz" className="action-card">
              <div className="action-icon">📝</div>
              <h3>Take Quiz</h3>
              <p>Test your disaster readiness knowledge</p>
            </Link>
            <Link to="/report" className="action-card">
              <div className="action-icon">📸</div>
              <h3>Report Incident</h3>
              <p>Report disasters and emergencies</p>
            </Link>
            <Link to="/volunteers" className="action-card">
              <div className="action-icon">🤝</div>
              <h3>Volunteer</h3>
              <p>Join our volunteer network</p>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;


