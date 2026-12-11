const AuditLog = require('../models/AuditLog');

function audit(action, entityType) {
  return async (req, res, next) => {
    res.on('finish', () => {
      if (res.statusCode < 400 && req.user) {
        AuditLog.create({
          userId: req.user._id,
          action,
          entityType,
          entityId: req.params.id,
          ip: req.ip,
          userAgent: String(req.get('user-agent') || '').slice(0, 300)
        }).catch(() => {});
      }
    });
    next();
  };
}

module.exports = audit;
