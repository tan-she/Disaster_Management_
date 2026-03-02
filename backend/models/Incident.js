const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Fire', 'Flood', 'Earthquake', 'Cyclone', 'Accident', 'Medical', 'Other']
    },
    severity: {
        type: String,
        required: true,
        enum: ['Low', 'Medium', 'High', 'Critical']
    },
    description: {
        type: String,
        required: true
    },
    location: {
        type: String, // You might want to break this down or use GeoJSON later
        required: true
    },
    image: {
        type: String, // URL
        default: null
    },
    assignedTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    status: {
        type: String,
        enum: ['Pending', 'Verified', 'In Progress', 'Rejected', 'Resolved'],
        default: 'Pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Incident', IncidentSchema);
