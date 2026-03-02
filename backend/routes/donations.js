const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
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

// @route   POST /api/donations
// @desc    Log a new donation
// @access  Private (Logged in users can donate/log)
router.post('/', verifyToken, async (req, res) => {
    let { amount, transactionId, message, type, items, deliveryMethod } = req.body;

    // Generate transactionId if not provided (especially for item donations)
    if (!transactionId) {
        transactionId = 'TXN-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
    }

    try {
        const newDonation = new Donation({
            donorId: req.user.id,
            amount,
            transactionId,
            message,
            type: type || 'money',
            items,
            deliveryMethod
        });

        const donation = await newDonation.save();
        res.json(donation);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/donations
// @desc    Get all donations (for transparency/admin)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const donations = await Donation.find().sort({ date: -1 }).populate('donorId', 'name');
        res.json(donations);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
