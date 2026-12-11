const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  invoiceNo: { type: String, unique: true, sparse: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', index: true },
  patientName: { type: String, required: true, trim: true, maxlength: 120 },
  patientPhone: { type: String, trim: true, maxlength: 24 },
  service: { type: String, trim: true, maxlength: 100, default: 'Consultation' },
  amount: { type: Number, required: true, min: 0 },
  method: { type: String, enum: ['Card', 'Bank Transfer', 'Cash', 'USSD', 'WhatsApp Pay Link', ''], default: '' },
  status: { type: String, enum: ['Paid', 'Unpaid', 'Pending'], default: 'Unpaid', index: true }
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
