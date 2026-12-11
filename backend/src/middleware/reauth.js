const User = require('../models/User');
const { verifyPassword } = require('../utils/password');

async function requireReauth(req, res, next) {
  if (!req.body?.password) return res.status(401).json({ error: 'Re-authentication required', code: 'ERR_REAUTH_REQUIRED' });
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !(await verifyPassword(req.body.password, user.passwordHash))) {
    return res.status(401).json({ error: 'Re-authentication failed', code: 'ERR_REAUTH_FAILED' });
  }
  delete req.body.password;
  next();
}

module.exports = requireReauth;
