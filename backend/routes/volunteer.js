const express = require('express');
const router = express.Router();
const ReliefRequest = require('../models/ReliefRequest');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

// @route   GET /api/volunteer/tasks
// @desc    Get all pending relief requests (tasks)
// @access  Private
router.get('/tasks', verifyToken, async (req, res) => {
    try {
        // Fetch pending requests
        const tasks = await ReliefRequest.find({ status: { $in: ['Pending', 'In Progress'] } }).sort({ createdAt: -1 });
        res.json(tasks);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/volunteer/certify
// @desc    Update volunteer certifications
// @access  Private
router.post('/certify', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (req.body.certification) {
            user.certifications.push(req.body.certification);
        }
        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
