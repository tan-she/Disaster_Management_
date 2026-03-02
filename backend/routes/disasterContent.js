
const express = require('express');
const router = express.Router();
const DisasterTip = require('../models/DisasterTip');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

// @route   GET /api/disaster-content
// @desc    Get all disaster content
// @access  Public
router.get('/', async (req, res) => {
    try {
        const content = await DisasterTip.find().sort({ createdAt: -1 });
        res.json(content);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/disaster-content
// @desc    Create new disaster content
// @access  Private (Admin only)
router.post('/', [auth, role(['admin'])], async (req, res) => {
    try {
        const { title, disasterType, content } = req.body;
        const newTip = new DisasterTip({
            title,
            disasterType,
            content
        });
        const tip = await newTip.save();
        res.json(tip);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/disaster-content/:id
// @desc    Update disaster content
// @access  Private (Admin only)
router.put('/:id', [auth, role(['admin'])], async (req, res) => {
    try {
        const { title, disasterType, content } = req.body;
        let tip = await DisasterTip.findById(req.params.id);
        if (!tip) return res.status(404).json({ msg: 'Content not found' });

        tip.title = title || tip.title;
        tip.disasterType = disasterType || tip.disasterType;
        tip.content = content || tip.content;

        await tip.save();
        res.json(tip);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/disaster-content/:id
// @desc    Delete disaster content
// @access  Private (Admin only)
router.delete('/:id', [auth, role(['admin'])], async (req, res) => {
    try {
        await DisasterTip.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Content removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
