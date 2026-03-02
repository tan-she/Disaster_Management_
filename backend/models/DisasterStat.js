const mongoose = require('mongoose');

const DisasterStatSchema = new mongoose.Schema({
    state: {
        type: String,
        required: true,
        unique: true
    },
    affectedCount: {
        type: Number,
        default: 0
    },
    deathCount: {
        type: Number,
        default: 0
    },
    reliefMaterialsCount: {
        type: Number,
        default: 0
    },
    activeAlerts: [{
        title: String,
        severity: String, // 'High', 'Medium', 'Low'
        district: String,
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('DisasterStat', DisasterStatSchema);
