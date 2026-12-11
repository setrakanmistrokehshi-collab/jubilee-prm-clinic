const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  method: { type: String, required: true },
  collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  timestamp: { type: Date, default: Date.now, immutable: true }
}, { timestamps: false });

module.exports = mongoose.model('PaymentLog', paymentSchema);
