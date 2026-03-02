// backend/models/DisasterTip.js

const mongoose = require('mongoose');

const DisasterTipSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    disasterType: {
        type: String, // e.g., 'Earthquake', 'Flood', 'Fire'
        required: true
    },
    content: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('DisasterTip', DisasterTipSchema);