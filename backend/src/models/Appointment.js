const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
  date: { type: Date, required: true, index: true },
  timeSlot: { type: String, required: true, maxlength: 20 },
  type: { type: String, enum: ['Check-up', 'Follow-up', 'Consult', 'Urgent', 'Well-child'], required: true },
  status: { type: String, enum: ['Scheduled', 'Checked In', 'In Consult', 'Completed', 'Cancelled'], default: 'Scheduled' },
  notes: { type: String, maxlength: 2000, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
