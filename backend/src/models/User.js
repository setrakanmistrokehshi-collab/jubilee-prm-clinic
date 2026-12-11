const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'doctor', 'receptionist', 'nurse'], default: 'receptionist' },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  failedLoginAttempts: { type: Number, default: 0, select: false },
  lockUntil: { type: Date, default: null, select: false },
  lastLoginAt: Date,
  tokenVersion: { type: Number, default: 0, select: false }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
