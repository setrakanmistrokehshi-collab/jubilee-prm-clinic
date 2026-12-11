const User = require('../models/User');
const { issueSession, revokeSession } = require('../middleware/auth');
const { verifyPassword, needsPasswordRehash, hashPassword } = require('../utils/password');

async function login(req, res) {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash +failedLoginAttempts +lockUntil');
  if (!user || user.isBanned || !user.isActive || (user.lockUntil && user.lockUntil > new Date())) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    const attempts = (user.failedLoginAttempts || 0) + 1;
    user.failedLoginAttempts = attempts;
    if (attempts >= 5) user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  if (await needsPasswordRehash(user.passwordHash)) user.passwordHash = await hashPassword(password);
  await user.save();
  await issueSession(user, res);
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

async function me(req, res) {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } });
}

function logout(req, res) {
  revokeSession(req, res);
  res.status(204).end();
}

module.exports = { login, me, logout };
