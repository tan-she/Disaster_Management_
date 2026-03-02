const mongoose = require('mongoose');

const VolunteerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow non-registered users to volunteer
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  location: {
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String }
  },
  skills: [{
    type: String,
    enum: [
      'First Aid',
      'Medical Care',
      'Search & Rescue',
      'Firefighting',
      'Transportation',
      'Communication',
      'Counseling',
      'Food Distribution',
      'Shelter Management',
      'Water Purification',
      'Technical Support',
      'Language Translation',
      'Child Care',
      'Elder Care',
      'Document Management',
      'Logistics',
      'Other'
    ]
  }],
  availability: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Weekends', 'On-call', 'Emergency Only'],
    default: 'On-call'
  },
  experience: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Active', 'Inactive'],
    default: 'Pending'
  },
  hoursContributed: {
    type: Number,
    default: 0
  },
  missionsCompleted: {
    type: Number,
    default: 0
  },
  certifications: [{
    name: String,
    issuedDate: Date,
    expiryDate: Date
  }],
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Volunteer', VolunteerSchema);
