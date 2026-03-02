import React, { useState, useEffect } from 'react';
import { FaComments, FaUsers, FaSearch, FaPlus, FaTimes, FaHeart, FaEye, FaReply, FaClock, FaThumbtack, FaCheckCircle, FaFilter } from 'react-icons/fa';
import axios from 'axios';
import './Forum.css';

const API_URL = 'http://localhost:5001/api';

const categories = [
  'All',
  'General Discussion',
  'Emergency Alerts',
  'Volunteer Coordination',
  'Resource Sharing',
  'Safety Tips',
  'Recovery Stories',
  'Questions & Answers',
  'Local Community',
  'Mental Health Support',
  'Missing Persons',
  'Donations & Aid'
];

const Forum = () => {
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [showPostDetail, setShowPostDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalComments: 0,
    categoryDistribution: []
  });

  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'General Discussion',
    author: '',
    tags: ''
  });

  const [newComment, setNewComment] = useState({
    content: '',
    author: ''
  });

  useEffect(() => {
    fetchPosts();
    fetchStats();
  }, [activeCategory, searchQuery, sortBy]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeCategory !== 'All') params.append('category', activeCategory);
      if (searchQuery) params.append('search', searchQuery);
      if (sortBy) params.append('sort', sortBy);

      const res = await axios.get(`${API_URL}/forum?${params}`);
      setPosts(res.data);
    } catch (err) {
      console.error('Error fetching posts:', err);
      // Set mock data
      setPosts(getMockPosts());
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/forum/stats`);
      setStats(res.data);
    } catch (err) {
      // Mock stats
      setStats({
        totalPosts: 2847,
        totalComments: 12543,
        categoryDistribution: [
          { _id: 'General Discussion', count: 543 },
          { _id: 'Safety Tips', count: 421 },
          { _id: 'Resource Sharing', count: 387 }
        ]
      });
    }
  };

  const getMockPosts = () => [
    {
      _id: '1',
      title: 'Essential Earthquake Safety Tips Everyone Should Know',
      content: 'Living in an earthquake-prone area taught me valuable lessons. Here are some essential tips that could save lives during an earthquake...',
      author: 'Priya Sharma',
      category: 'Safety Tips',
      views: 1247,
      likes: 89,
      comments: [
        { _id: 'c1', author: 'Rahul K.', content: 'Great tips! The drop, cover, and hold method really works.', createdAt: new Date(Date.now() - 3600000) },
        { _id: 'c2', author: 'Meera P.', content: 'Thank you for sharing. I will share this with my family.', createdAt: new Date(Date.now() - 7200000) }
      ],
      isPinned: true,
      createdAt: new Date(Date.now() - 86400000)
    },
    {
      _id: '2',
      title: 'Volunteer Coordination for Chennai Flood Relief',
      content: 'We need volunteers urgently for flood relief operations in Chennai. If you can help with food distribution, medical aid, or transportation, please comment below.',
      author: 'Relief Coordinator',
      category: 'Volunteer Coordination',
      views: 892,
      likes: 67,
      comments: [
        { _id: 'c3', author: 'Vikram S.', content: 'I can help with transportation. Have access to a vehicle.', createdAt: new Date(Date.now() - 1800000) }
      ],
      isPinned: true,
      createdAt: new Date(Date.now() - 43200000)
    },
    {
      _id: '3',
      title: 'How we rebuilt our community after the cyclone',
      content: 'Our village was devastated by Cyclone Amphan. Here is our journey of recovery and the lessons we learned about community resilience...',
      author: 'Anita Desai',
      category: 'Recovery Stories',
      views: 2341,
      likes: 156,
      comments: [
        { _id: 'c4', author: 'Jay M.', content: 'Such an inspiring story! Your community is truly amazing.', createdAt: new Date(Date.now() - 172800000) }
      ],
      isResolved: true,
      createdAt: new Date(Date.now() - 259200000)
    },
    {
      _id: '4',
      title: 'Free medical supplies available - Mumbai',
      content: 'We have excess medical supplies from our relief camp. Available: First aid kits, bandages, antiseptic solutions. Pick up from Andheri West.',
      author: 'Dr. Suresh Kumar',
      category: 'Resource Sharing',
      views: 456,
      likes: 34,
      comments: [],
      createdAt: new Date(Date.now() - 172800000)
    },
    {
      _id: '5',
      title: 'Dealing with anxiety after flood trauma',
      content: 'It has been 3 months since the floods, but I still feel anxious whenever it rains. Has anyone else experienced this? How do you cope?',
      author: 'Anonymous',
      category: 'Mental Health Support',
      views: 678,
      likes: 45,
      comments: [
        { _id: 'c5', author: 'Counselor Maya', content: 'What you are experiencing is completely normal. This is a form of PTSD. I recommend speaking with a mental health professional.', createdAt: new Date(Date.now() - 86400000) },
        { _id: 'c6', author: 'Survivor_2023', content: 'I felt the same way. It gets better with time. Talking about it helped me a lot.', createdAt: new Date(Date.now() - 43200000) }
      ],
      createdAt: new Date(Date.now() - 345600000)
    },
    {
      _id: '6',
      title: 'Question: Best emergency kit essentials?',
      content: 'I am preparing an emergency kit for my family. What are the absolute essentials I should include? Budget is around Rs. 5000.',
      author: 'New Prepper',
      category: 'Questions & Answers',
      views: 523,
      likes: 28,
      comments: [
        { _id: 'c7', author: 'Prepared Parent', content: 'Water (1 gallon per person per day), non-perishable food, first aid kit, flashlight, batteries, and important documents.', createdAt: new Date(Date.now() - 7200000) }
      ],
      isResolved: true,
      createdAt: new Date(Date.now() - 432000000)
    }
  ];

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.title || !newPost.content) return;

    try {
      const postData = {
        ...newPost,
        author: newPost.author || 'Anonymous',
        tags: newPost.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      };

      await axios.post(`${API_URL}/forum`, postData);
      setShowNewPostModal(false);
      setNewPost({ title: '', content: '', category: 'General Discussion', author: '', tags: '' });
      fetchPosts();
    } catch (err) {
      console.error('Error creating post:', err);
      // Add to local state for demo
      const mockPost = {
        _id: Date.now().toString(),
        ...newPost,
        author: newPost.author || 'Anonymous',
        views: 0,
        likes: 0,
        comments: [],
        createdAt: new Date()
      };
      setPosts([mockPost, ...posts]);
      setShowNewPostModal(false);
      setNewPost({ title: '', content: '', category: 'General Discussion', author: '', tags: '' });
    }
  };

  const handleAddComment = async (postId) => {
    if (!newComment.content) return;

    try {
      await axios.post(`${API_URL}/forum/${postId}/comments`, {
        ...newComment,
        author: newComment.author || 'Anonymous'
      });
      fetchPosts();
      setNewComment({ content: '', author: '' });
    } catch (err) {
      console.error('Error adding comment:', err);
      // Add locally for demo
      const updatedPosts = posts.map(post => {
        if (post._id === postId) {
          return {
            ...post,
            comments: [...post.comments, {
              _id: Date.now().toString(),
              author: newComment.author || 'Anonymous',
              content: newComment.content,
              createdAt: new Date()
            }]
          };
        }
        return post;
      });
      setPosts(updatedPosts);
      if (showPostDetail) {
        setShowPostDetail(updatedPosts.find(p => p._id === postId));
      }
      setNewComment({ content: '', author: '' });
    }
  };

  const handleLike = async (postId) => {
    try {
      await axios.put(`${API_URL}/forum/${postId}/like`);
      fetchPosts();
    } catch (err) {
      // Update locally
      const updatedPosts = posts.map(post =>
        post._id === postId ? { ...post, likes: post.likes + 1 } : post
      );
      setPosts(updatedPosts);
      if (showPostDetail && showPostDetail._id === postId) {
        setShowPostDetail({ ...showPostDetail, likes: showPostDetail.likes + 1 });
      }
    }
  };

  const formatDate = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const getCategoryColor = (category) => {
    const colors = {
      'General Discussion': '#6366f1',
      'Emergency Alerts': '#dc2626',
      'Volunteer Coordination': '#059669',
      'Resource Sharing': '#0891b2',
      'Safety Tips': '#d97706',
      'Recovery Stories': '#7c3aed',
      'Questions & Answers': '#2563eb',
      'Local Community': '#db2777',
      'Mental Health Support': '#8b5cf6',
      'Missing Persons': '#be123c',
      'Donations & Aid': '#16a34a'
    };
    return colors[category] || '#64748b';
  };

  const filteredPosts = activeCategory === 'All'
    ? posts
    : posts.filter(post => post.category === activeCategory);

  return (
    <div className="forum-page">
      {/* Hero Section */}
      <div className="forum-hero">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1>Community Forum</h1>
          <p>Connect, share experiences, and support each other through disasters</p>
          <div className="hero-stats">
            <div className="hero-stat">
              <FaComments />
              <span>{stats.totalPosts.toLocaleString()} Discussions</span>
            </div>
            <div className="hero-stat">
              <FaUsers />
              <span>{stats.totalComments.toLocaleString()} Comments</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container forum-container">
        {/* Sidebar */}
        <aside className="forum-sidebar">
          <button className="btn-new-post" onClick={() => setShowNewPostModal(true)}>
            <FaPlus /> Start a Discussion
          </button>

          <div className="sidebar-section">
            <h3>Categories</h3>
            <ul className="category-list">
              {categories.map(category => (
                <li key={category}>
                  <button
                    className={`category-btn ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category !== 'All' && (
                      <span
                        className="category-dot"
                        style={{ background: getCategoryColor(category) }}
                      ></span>
                    )}
                    {category}
                    {category === 'All' && <span className="count">{posts.length}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-section community-guidelines">
            <h3>Community Guidelines</h3>
            <ul>
              <li>Be respectful and supportive</li>
              <li>Verify information before sharing</li>
              <li>Report false information</li>
              <li>Protect personal information</li>
              <li>Help others when you can</li>
            </ul>
          </div>
        </aside>

        {/* Main Content */}
        <main className="forum-main">
          {/* Search and Filter Bar */}
          <div className="forum-toolbar">
            <div className="search-box">
              <FaSearch />
              <input
                type="text"
                placeholder="Search discussions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="sort-dropdown">
              <FaFilter />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="recent">Most Recent</option>
                <option value="popular">Most Viewed</option>
                <option value="most-liked">Most Liked</option>
              </select>
            </div>
          </div>

          {/* Posts List */}
          <div className="posts-list">
            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>Loading discussions...</p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="empty-state">
                <FaComments />
                <h3>No discussions found</h3>
                <p>Be the first to start a conversation!</p>
                <button className="btn-primary" onClick={() => setShowNewPostModal(true)}>
                  Start a Discussion
                </button>
              </div>
            ) : (
              filteredPosts.map(post => (
                <article key={post._id} className="post-card" onClick={() => setShowPostDetail(post)}>
                  <div className="post-badges">
                    {post.isPinned && (
                      <span className="badge pinned">
                        <FaThumbtack /> Pinned
                      </span>
                    )}
                    {post.isResolved && (
                      <span className="badge resolved">
                        <FaCheckCircle /> Resolved
                      </span>
                    )}
                  </div>

                  <div className="post-content">
                    <span
                      className="post-category"
                      style={{ background: `${getCategoryColor(post.category)}15`, color: getCategoryColor(post.category) }}
                    >
                      {post.category}
                    </span>
                    <h3 className="post-title">{post.title}</h3>
                    <p className="post-excerpt">{post.content.substring(0, 150)}...</p>
                  </div>

                  <div className="post-meta">
                    <div className="post-author">
                      <div className="author-avatar">
                        {post.author.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="author-name">{post.author}</span>
                        <span className="post-date">
                          <FaClock /> {formatDate(post.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="post-stats">
                      <span><FaEye /> {post.views}</span>
                      <span><FaHeart /> {post.likes}</span>
                      <span><FaReply /> {post.comments.length}</span>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </main>
      </div>

      {/* New Post Modal */}
      {showNewPostModal && (
        <div className="modal-overlay" onClick={() => setShowNewPostModal(false)}>
          <div className="modal-content new-post-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowNewPostModal(false)}>
              <FaTimes />
            </button>
            <h2>Start a New Discussion</h2>
            <form onSubmit={handleCreatePost}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  placeholder="What would you like to discuss?"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newPost.category}
                    onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                  >
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Your Name (optional)</label>
                  <input
                    type="text"
                    value={newPost.author}
                    onChange={(e) => setNewPost({ ...newPost, author: e.target.value })}
                    placeholder="Anonymous"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Content *</label>
                <textarea
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  placeholder="Share your thoughts, questions, or information..."
                  rows="6"
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label>Tags (comma separated)</label>
                <input
                  type="text"
                  value={newPost.tags}
                  onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })}
                  placeholder="e.g., safety, flood, tips"
                />
              </div>
              <button type="submit" className="btn-submit">
                Post Discussion
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Post Detail Modal */}
      {showPostDetail && (
        <div className="modal-overlay" onClick={() => setShowPostDetail(null)}>
          <div className="modal-content post-detail-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowPostDetail(null)}>
              <FaTimes />
            </button>

            <div className="post-detail-header">
              <div className="post-badges">
                {showPostDetail.isPinned && (
                  <span className="badge pinned"><FaThumbtack /> Pinned</span>
                )}
                {showPostDetail.isResolved && (
                  <span className="badge resolved"><FaCheckCircle /> Resolved</span>
                )}
              </div>
              <span
                className="post-category"
                style={{ background: `${getCategoryColor(showPostDetail.category)}15`, color: getCategoryColor(showPostDetail.category) }}
              >
                {showPostDetail.category}
              </span>
              <h2>{showPostDetail.title}</h2>
              <div className="post-author-detail">
                <div className="author-avatar large">
                  {showPostDetail.author.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="author-name">{showPostDetail.author}</span>
                  <span className="post-date">{formatDate(showPostDetail.createdAt)}</span>
                </div>
              </div>
            </div>

            <div className="post-detail-content">
              <p>{showPostDetail.content}</p>
            </div>

            <div className="post-detail-actions">
              <button className="action-btn" onClick={() => handleLike(showPostDetail._id)}>
                <FaHeart /> {showPostDetail.likes} Likes
              </button>
              <span className="action-stat"><FaEye /> {showPostDetail.views} Views</span>
              <span className="action-stat"><FaReply /> {showPostDetail.comments.length} Comments</span>
            </div>

            <div className="comments-section">
              <h3>Comments ({showPostDetail.comments.length})</h3>

              <div className="add-comment">
                <div className="comment-form">
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={newComment.author}
                    onChange={(e) => setNewComment({ ...newComment, author: e.target.value })}
                  />
                  <textarea
                    placeholder="Write a comment..."
                    value={newComment.content}
                    onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
                    rows="3"
                  ></textarea>
                  <button
                    className="btn-comment"
                    onClick={() => handleAddComment(showPostDetail._id)}
                    disabled={!newComment.content}
                  >
                    Post Comment
                  </button>
                </div>
              </div>

              <div className="comments-list">
                {showPostDetail.comments.length === 0 ? (
                  <p className="no-comments">No comments yet. Be the first to comment!</p>
                ) : (
                  showPostDetail.comments.map(comment => (
                    <div key={comment._id} className="comment">
                      <div className="comment-avatar">
                        {comment.author.charAt(0).toUpperCase()}
                      </div>
                      <div className="comment-content">
                        <div className="comment-header">
                          <span className="comment-author">{comment.author}</span>
                          <span className="comment-date">{formatDate(comment.createdAt)}</span>
                        </div>
                        <p>{comment.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Forum;
