const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true, maxlength: 100 },
  entityType: { type: String, required: true, maxlength: 50 },
  entityId: { type: mongoose.Schema.Types.ObjectId },
  ip: { type: String, maxlength: 64 },
  userAgent: { type: String, maxlength: 300 },
  timestamp: { type: Date, default: Date.now, immutable: true }
}, { timestamps: false });

auditSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne'], function rejectMutation() {
  throw new Error('Audit records are immutable');
});

module.exports = mongoose.model('AuditLog', auditSchema);
