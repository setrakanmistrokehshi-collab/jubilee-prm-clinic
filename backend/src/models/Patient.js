const mongoose = require('mongoose');
const { encryptField, decryptField } = require('../utils/encryption');

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  fullName: { type: String, required: true, trim: true, maxlength: 120, index: true },
  phone: { type: String, required: true, trim: true, maxlength: 512, unique: true },
  phoneHash: { type: String, required: true, unique: true, index: true },
  email: { type: String, trim: true, maxlength: 512 },
  doctor: { type: String, trim: true, maxlength: 120, default: '' },
  time: { type: String, trim: true, maxlength: 40, default: '' },
  type: { type: String, trim: true, maxlength: 80, default: 'Check-up' },
  bill: { type: Number, min: 0, default: 25000 },
  status: { type: String, enum: ['Expected', 'Waiting', 'In Consult', 'Seen', 'Cancelled'], default: 'Expected', index: true },
  address: { type: String, maxlength: 300, default: '' },
  dateOfBirth: Date,
  gender: { type: String, enum: ['', 'Female', 'Male', 'Other', 'Prefer not to say'], default: '' },
  bloodGroup: { type: String, maxlength: 10, default: '' },
  allergies: [{ type: String, maxlength: 100 }],
  emergencyContact: { type: String, maxlength: 300, default: '' },
  notes: { type: String, maxlength: 2000, default: '' },
  vitals: {
    bp: { type: String, maxlength: 30, default: '120/80' },
    temp: { type: String, maxlength: 30, default: '98.6°F' },
    heartRate: { type: String, maxlength: 30, default: '72 bpm' }
  },
  doctorRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  appointmentTime: String,
  billAmount: { type: Number, min: 0, default: 25000 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isDeleted: { type: Boolean, default: false, index: true }
}, { timestamps: true });

patientSchema.index({ fullName: 'text' });
patientSchema.pre('validate', function encryptPii() {
  if (this.isModified('phone')) {
    this.phoneHash = require('../utils/encryption').hashPhone(this.phone);
    this.phone = encryptField(this.phone);
  }
  if (this.isModified('email') && this.email) this.email = encryptField(this.email);
});
patientSchema.methods.toSafeObject = function toSafeObject() {
  const object = this.toObject();
  object.phone = decryptField(object.phone);
  if (object.email) object.email = decryptField(object.email);
  delete object.phoneHash;
  return object;
};
module.exports = mongoose.model('Patient', patientSchema);
