const mongoose = require('mongoose');

const ReliefRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String, // 'Food', 'Water', 'Medical', 'Evacuation', 'Clothes', 'Other'
        required: true
    },
    description: {
        type: String
    },
    location: {
        lat: Number,
        lng: Number,
        address: String
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
        default: 'Pending'
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // Volunteer ID
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('ReliefRequest', ReliefRequestSchema);
