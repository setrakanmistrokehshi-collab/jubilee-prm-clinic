const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 120 },
  templateName: { type: String, required: true, maxlength: 100 },
  recipientsCount: { type: Number, min: 0, default: 0 },
  sentCount: { type: Number, min: 0, default: 0 },
  readRate: { type: Number, min: 0, max: 100, default: 0 },
  status: { type: String, enum: ['Sent', 'Partial', 'Failed'], default: 'Sent' }
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
