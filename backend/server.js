// const express = require('express');
// const cors = require('cors');
// require('dotenv').config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Routes
// app.get('/', (req, res) => {
//   res.json({ message: 'Backend server is running!' });
// });

// app.get('/api/health', (req, res) => {
//   res.json({ status: 'OK', message: 'Server is healthy' });
// });

// // Start server
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

// // backend/server.js

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const DisasterTip = require('./models/DisasterTip'); // Import the Model

// Load environment variables from .env file
dotenv.config();

const app = express();

// --- Middleware ---
// Enable All CORS Requests (Crucial for frontend/backend communication)
app.use(cors());
// Body parser for JSON data
app.use(express.json());

// --- Database Connection ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/disaster_db';
const PORT = process.env.PORT || 5000; // Use port 5000 as planned

// --- Routes ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/citizen', require('./routes/citizen'));
app.use('/api/volunteer', require('./routes/volunteer'));
app.use('/api/volunteers', require('./routes/volunteers'));
app.use('/api/forum', require('./routes/forum'));
app.use('/api/donations', require('./routes/donations'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/incidents', require('./routes/incidents'));
app.use('/api/disaster-content', require('./routes/disasterContent'));

mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected Successfully!'))
    .catch(err => console.log('MongoDB Connection Error:', err));


// --- API Routes ---

// @route   GET /api/tips
// @desc    Get all disaster awareness tips
// @access  Public
app.get('/api/tips', async (req, res) => {
    try {
        const tips = await DisasterTip.find().sort({ createdAt: -1 });
        res.json(tips);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


const http = require('http');
const { Server } = require("socket.io");

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:3000", "http://localhost:5173"], // Allow frontend dev servers
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// Make io accessible to routes
app.set('io', io);

// --- Server Listener ---
server.listen(PORT, () => console.log(`Server started on port ${PORT}`));

// *** NOTE: You must manually insert some data into your MongoDB database
// before running the frontend to see content! ***

//
