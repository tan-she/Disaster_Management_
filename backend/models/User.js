const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'volunteer', 'citizen'],
    default: 'citizen'
  },
  state: {
    type: String, // Only for admin
    default: null
  },
  phone: {
    type: String,
    default: ''
  },
  location: {
    lat: Number,
    lng: Number
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);
