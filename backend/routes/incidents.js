const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Incident = require('../models/Incident');

// @route   POST /api/incidents
// @desc    Report a new incident
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { type, severity, description, location, image } = req.body;

        const newIncident = new Incident({
            userId: req.user.id,
            type,
            severity,
            description,
            location,
            image
        });

        const incident = await newIncident.save();
        res.json(incident);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/incidents
// @desc    Get all incidents (optionally filter by user)
// @access  Public (or Private logic inside)
router.get('/', async (req, res) => {
    try {
        // If we want to filter by user: req.query.user_id
        const incidents = await Incident.find().sort({ createdAt: -1 });
        res.json(incidents);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/incidents/:id/status
// @desc    Update incident status (Verified, Rejected, Resolved)
// @access  Private (Admin only)
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        // In a real app, check if req.user.role === 'admin'

        let incident = await Incident.findById(req.params.id);
        if (!incident) return res.status(404).json({ msg: 'Incident not found' });

        incident.status = status;
        await incident.save();

        res.json(incident);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/incidents/:id/assign
// @desc    Assign volunteers to incident
// @access  Private (Admin only)
router.put('/:id/assign', auth, async (req, res) => {
    try {
        const { volunteerIds } = req.body; // Array of IDs

        let incident = await Incident.findById(req.params.id);
        if (!incident) return res.status(404).json({ msg: 'Incident not found' });

        incident.assignedTo = volunteerIds;
        incident.status = 'In Progress'; // Automatically update status
        await incident.save();

        res.json(incident);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/incidents/:id
// @desc    Delete an incident
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) return res.status(404).json({ msg: 'Incident not found' });

        await Incident.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Incident removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/incidents/:id/join
// @desc    Volunteer joins an incident
// @access  Private
router.put('/:id/join', auth, async (req, res) => {
    try {
        let incident = await Incident.findById(req.params.id);
        if (!incident) return res.status(404).json({ msg: 'Incident not found' });

        // Add user if not already assigned
        if (!incident.assignedTo.includes(req.user.id)) {
            incident.assignedTo.push(req.user.id);
            if (incident.status === 'Verified') {
                incident.status = 'In Progress';
            }
            await incident.save();
        }

        res.json(incident);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
