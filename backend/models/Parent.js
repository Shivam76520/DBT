const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema({
  mobileNumber: {
    type: String,
    required: false,
    unique: true,
    sparse: true
  },
  aadhaarNumber: {
    type: String,
    required: false,
    unique: true,
    sparse: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: false
  },
  children: [{
    name: String,
    age: Number,
    school: String,
    class: String
  }],
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Parent', parentSchema);