const express = require('express');
const router = express.Router();
const ReliefRequest = require('../models/ReliefRequest');
const DisasterStat = require('../models/DisasterStat');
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

// @route   POST /api/citizen/sos
// @desc    Submit a relief request (SOS)
// @access  Private
router.post('/sos', verifyToken, async (req, res) => {
    try {
        const { type, description, location } = req.body;
        const newRequest = new ReliefRequest({
            userId: req.user.id,
            type,
            description,
            location
        });

        const request = await newRequest.save();
        res.json(request);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/citizen/alerts
// @desc    Get global disaster alerts
// @access  Public (or Private)
router.get('/alerts', async (req, res) => {
    try {
        // Collect all active alerts from all states
        const stats = await DisasterStat.find().select('state activeAlerts');
        let allAlerts = [];
        stats.forEach(stat => {
            if (stat.activeAlerts && stat.activeAlerts.length > 0) {
                const alertsWithState = stat.activeAlerts.map(a => ({ ...a.toObject(), state: stat.state }));
                allAlerts = [...allAlerts, ...alertsWithState];
            }
        });
        res.json(allAlerts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
