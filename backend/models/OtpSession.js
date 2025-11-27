const mongoose = require('mongoose');

const OtpSessionSchema = new mongoose.Schema({
  sessionId: { type: String, unique: true },
  identifier: String, // mobile / aadhaar / email / teacherId / studentId
  role: String,
  code: String,
  attempts: { type: Number, default: 0 },
  maxAttempts: { type: Number, default: 3 },
  used: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  expiresAt: Date,
  cooldownUntil: Date
});

module.exports = mongoose.model('OtpSession', OtpSessionSchema);
