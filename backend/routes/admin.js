const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const User = require('../models/User');
const Volunteer = require('../models/Volunteer');
const ReliefRequest = require('../models/ReliefRequest');
const ForumPost = require('../models/ForumPost');
const DisasterStat = require('../models/DisasterStat');
const Alert = require('../models/Alert');
const Donation = require('../models/Donation');
const bcrypt = require('bcryptjs');

// @route   GET /api/admin/stats
// @desc    Get general platform stats
// @access  Private (Admin only)
router.get('/stats', [auth, role(['admin'])], async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalVolunteers = await Volunteer.countDocuments();
        const activeAlerts = await DisasterStat.aggregate([{ $group: { _id: null, total: { $sum: "$activeAlerts" } } }]);
        const pendingRelief = await ReliefRequest.countDocuments({ status: 'Pending' });
        const totalForumPosts = await ForumPost.countDocuments();

        // Calculate total monetary donations
        const donationStats = await Donation.aggregate([
            { $match: { type: 'money' } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const totalDonations = donationStats[0]?.total || 0;

        res.json({
            totalUsers,
            totalVolunteers,
            activeAlerts: activeAlerts[0]?.total || 0,
            reliefRequests: pendingRelief,
            forumPosts: totalForumPosts,
            donations: totalDonations
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/admin/users
// @desc    Create a new user
// @access  Private (Admin only)
router.post('/users', [auth, role(['admin'])], async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        user = new User({
            name,
            email,
            password,
            role: role || 'citizen'
        });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', [auth, role(['admin'])], async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ date: -1 });
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/admin/volunteers
// @desc    Get all volunteer applications
// @access  Private (Admin only)
router.get('/volunteers', [auth, role(['admin'])], async (req, res) => {
    try {
        const volunteers = await Volunteer.find().sort({ createdAt: -1 });
        res.json(volunteers);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/admin/donations
// @desc    Get all donations
// @access  Private (Admin only)
router.get('/donations', [auth, role(['admin'])], async (req, res) => {
    try {
        const donations = await Donation.find().populate('donorId', 'name email').sort({ createdAt: -1 });
        res.json(donations);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/admin/relief
// @desc    Get all relief requests
// @access  Private (Admin only)
router.get('/relief', [auth, role(['admin'])], async (req, res) => {
    try {
        const requests = await ReliefRequest.find().populate('userId', 'name email').sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/admin/stats/:state
// @desc    Get disaster stats for a specific state
// @access  Private (Admin only)
router.get('/state-stats/:state', [auth, role(['admin'])], async (req, res) => {
    try {
        let stats = await DisasterStat.findOne({ state: req.params.state });
        if (!stats) {
            stats = new DisasterStat({ state: req.params.state });
            await stats.save();
        }
        res.json(stats);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.post('/state-stats/:state', [auth, role(['admin'])], async (req, res) => {
    const { affectedCount, deathCount, reliefMaterialsCount, activeAlerts } = req.body;
    try {
        let stats = await DisasterStat.findOne({ state: req.params.state });
        if (!stats) {
            stats = new DisasterStat({ state: req.params.state });
        }

        if (affectedCount !== undefined) stats.affectedCount = affectedCount;
        if (deathCount !== undefined) stats.deathCount = deathCount;
        if (reliefMaterialsCount !== undefined) stats.reliefMaterialsCount = reliefMaterialsCount;
        if (activeAlerts !== undefined) stats.activeAlerts = activeAlerts;

        stats.lastUpdated = Date.now();
        await stats.save();
        res.json(stats);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/admin/broadcast-alert
// @desc    Broadcast a new emergency alert
// @access  Private (Admin only)
router.post('/broadcast-alert', [auth, role(['admin'])], async (req, res) => {
    const { title, location, status, image, severity, type, description } = req.body;
    try {
        const newAlert = new Alert({
            title,
            location,
            status: status || 'Active',
            type: type || 'General',
            severity: severity || 'medium',
            description: description || '',
            image: image || '/images/disaster1.jpg'
        });

        await newAlert.save();

        const io = req.app.get('io');
        if (io) {
            io.emit('new_alert', newAlert);
        }

        res.json({ msg: 'Alert broadcasted successfully', alert: newAlert });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/admin/volunteer-status/:id
// @desc    Update volunteer application status
// @access  Private (Admin only)
router.put('/volunteer-status/:id', [auth, role(['admin'])], async (req, res) => {
    const { status } = req.body; // 'Approved' or 'Rejected'
    try {
        let volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) return res.status(404).json({ msg: 'Volunteer not found' });

        volunteer.status = status;
        await volunteer.save();

        // Also update the User role if approved
        if (status === 'Approved') {
            await User.findByIdAndUpdate(volunteer.userId, { role: 'volunteer' });
        }

        const io = req.app.get('io');
        if (io) {
            io.emit('volunteer_updated', volunteer);
        }

        res.json(volunteer);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/admin/relief-status/:id
// @desc    Update relief request status
// @access  Private (Admin only)
router.put('/relief-status/:id', [auth, role(['admin'])], async (req, res) => {
    const { status } = req.body;
    try {
        let request = await ReliefRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ msg: 'Request not found' });

        request.status = status;
        await request.save();
        res.json(request);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/admin/user/:id
// @desc    Delete a user
// @access  Private (Admin only)
router.delete('/user/:id', [auth, role(['admin'])], async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ msg: 'User deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/admin/alert/:id
// @desc    Delete an alert
// @access  Private (Admin only)
router.delete('/alert/:id', [auth, role(['admin'])], async (req, res) => {
    try {
        await Alert.findByIdAndDelete(req.params.id);

        const io = req.app.get('io');
        if (io) {
            io.emit('delete_alert', req.params.id);
        }

        res.json({ msg: 'Alert deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
