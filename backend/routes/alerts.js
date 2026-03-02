const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const Alert = require('../models/Alert');

// @route   GET /api/alerts
// @desc    Get all active alerts
// @access  Public
router.get('/', async (req, res) => {
    try {
        const alerts = await Alert.find({ status: 'Active' }).sort({ date: -1 });
        res.json(alerts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
