const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
    donorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    type: {
        type: String,
        enum: ['money', 'items'],
        default: 'money'
    },
    amount: {
        type: Number,
        required: function () { return this.type === 'money'; }
    },
    currency: {
        type: String,
        default: 'INR'
    },
    items: [{
        itemId: String,
        name: String,
        category: String,
        quantity: Number,
        unit: String
    }],
    transactionId: {
        type: String,
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'verified'],
        default: 'pending'
    },
    deliveryMethod: {
        type: String, // 'pickup', 'dropoff', etc.
    },
    volunteerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    message: String,
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Donation', DonationSchema);
