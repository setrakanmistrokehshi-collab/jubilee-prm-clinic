const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  specialty: { type: String, trim: true, maxlength: 100, default: 'General Medicine' },
  experience: { type: String, trim: true, maxlength: 50, default: '' },
  hours: { type: String, trim: true, maxlength: 100, default: '' },
  available: { type: Boolean, default: true },
  visitsCount: { type: Number, min: 0, default: 0 },
  rating: { type: Number, min: 0, max: 5, default: 4.8 }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
