const express = require('express');
const router = express.Router();
const Volunteer = require('../models/Volunteer');
const jwt = require('jsonwebtoken');

// Middleware to verify token (optional for some routes)
const verifyToken = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) {
        req.user = null;
        return next();
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded.user;
        next();
    } catch (err) {
        req.user = null;
        next();
    }
};

// @route   GET /api/volunteers
// @desc    Get all approved volunteers
// @access  Public
router.get('/', async (req, res) => {
    try {
        const volunteers = await Volunteer.find({ status: { $in: ['Approved', 'Active'] } })
            .sort({ createdAt: -1 })
            .select('-emergencyContact'); // Don't expose emergency contacts publicly
        res.json(volunteers);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/volunteers/stats
// @desc    Get volunteer statistics
// @access  Public
router.get('/stats', async (req, res) => {
    try {
        const totalVolunteers = await Volunteer.countDocuments({ status: { $in: ['Approved', 'Active'] } });
        const totalHours = await Volunteer.aggregate([
            { $match: { status: { $in: ['Approved', 'Active'] } } },
            { $group: { _id: null, total: { $sum: '$hoursContributed' } } }
        ]);
        const totalMissions = await Volunteer.aggregate([
            { $match: { status: { $in: ['Approved', 'Active'] } } },
            { $group: { _id: null, total: { $sum: '$missionsCompleted' } } }
        ]);
        const skillsDistribution = await Volunteer.aggregate([
            { $match: { status: { $in: ['Approved', 'Active'] } } },
            { $unwind: '$skills' },
            { $group: { _id: '$skills', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            totalVolunteers,
            totalHours: totalHours[0]?.total || 0,
            totalMissions: totalMissions[0]?.total || 0,
            skillsDistribution
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/volunteers/register
// @desc    Register as a volunteer
// @access  Public
router.post('/register', verifyToken, async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            location,
            skills,
            availability,
            experience,
            emergencyContact
        } = req.body;

        // Check if already registered
        const existingVolunteer = await Volunteer.findOne({ email });
        if (existingVolunteer) {
            return res.status(400).json({ msg: 'Email already registered as volunteer' });
        }

        const newVolunteer = new Volunteer({
            userId: req.user?.id || null,
            name,
            email,
            phone,
            location,
            skills,
            availability,
            experience,
            emergencyContact,
            status: 'Pending'
        });

        const volunteer = await newVolunteer.save();

        const io = req.app.get('io');
        if (io) {
            io.emit('new_volunteer', volunteer);
        }

        res.json(volunteer);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/volunteers/:id
// @desc    Get volunteer by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) {
            return res.status(404).json({ msg: 'Volunteer not found' });
        }
        res.json(volunteer);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Volunteer not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/volunteers/:id
// @desc    Update volunteer profile
// @access  Private
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) {
            return res.status(404).json({ msg: 'Volunteer not found' });
        }

        const updatedFields = req.body;
        const updatedVolunteer = await Volunteer.findByIdAndUpdate(
            req.params.id,
            { $set: updatedFields },
            { new: true }
        );

        res.json(updatedVolunteer);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/volunteers/opportunities
// @desc    Get volunteer opportunities
// @access  Public
router.get('/opportunities/list', async (req, res) => {
    try {
        // Return mock opportunities for now
        const opportunities = [
            {
                _id: '1',
                title: 'Emergency Response Team',
                description: 'Join our rapid response team for immediate disaster relief.',
                location: 'Multiple Locations',
                skills: ['First Aid', 'Search & Rescue'],
                urgency: 'High',
                volunteers_needed: 10,
                volunteers_registered: 6
            },
            {
                _id: '2',
                title: 'Food Distribution Drive',
                description: 'Help distribute food supplies to affected communities.',
                location: 'Delhi NCR',
                skills: ['Food Distribution', 'Logistics'],
                urgency: 'Medium',
                volunteers_needed: 20,
                volunteers_registered: 12
            },
            {
                _id: '3',
                title: 'Medical Camp Support',
                description: 'Assist medical professionals in relief camps.',
                location: 'Chennai',
                skills: ['Medical Care', 'First Aid'],
                urgency: 'High',
                volunteers_needed: 15,
                volunteers_registered: 8
            },
            {
                _id: '4',
                title: 'Shelter Management',
                description: 'Help manage temporary shelters for displaced families.',
                location: 'Mumbai',
                skills: ['Shelter Management', 'Counseling'],
                urgency: 'Medium',
                volunteers_needed: 8,
                volunteers_registered: 5
            },
            {
                _id: '5',
                title: 'Communication & Coordination',
                description: 'Coordinate rescue efforts and maintain communication lines.',
                location: 'Remote',
                skills: ['Communication', 'Technical Support'],
                urgency: 'Low',
                volunteers_needed: 5,
                volunteers_registered: 3
            }
        ];
        res.json(opportunities);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
