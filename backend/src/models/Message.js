const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  from: { type: String, maxlength: 40, default: '' },
  to: { type: String, maxlength: 40, default: '' },
  name: { type: String, maxlength: 120, default: '' },
  text: { type: String, required: true, maxlength: 4096 },
  direction: { type: String, enum: ['in', 'out'], required: true },
  phone: { type: String, required: true, maxlength: 40, index: true },
  status: { type: String, enum: ['sent', 'delivered', 'read', 'failed'], default: 'sent' },
  metaMessageId: { type: String, sparse: true, index: true },
  templateName: { type: String, maxlength: 100, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
