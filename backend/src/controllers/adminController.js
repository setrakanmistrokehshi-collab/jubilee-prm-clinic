const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { paginationParams, paginated } = require('../utils/pagination');
const { hashPassword } = require('../utils/password');

async function listUsers(req, res) {
  const { page, limit, skip } = paginationParams(req.query);
  const [data, total] = await Promise.all([User.find().select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), User.countDocuments()]);
  res.json(paginated(data, page, limit, total));
}

async function register(req, res) {
  const { name, email, password, role, doctorId } = req.validated.body;
  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email: email.toLowerCase(), passwordHash, role, doctorId: role === 'doctor' ? doctorId : null });
  res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

async function updateRole(req, res) {
  const { role, doctorId } = req.validated.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role, doctorId: role === 'doctor' ? doctorId : null },
    { new: true, runValidators: true }
  ).select('-passwordHash');
  if (!user) return res.status(404).json({ error: 'User not found', code: 'ERR_NOT_FOUND' });
  res.json({ user });
}

async function banUser(req, res) {
  const user = await User.findByIdAndUpdate(req.params.id, { isBanned: req.validated.body.banned, tokenVersion: Date.now() }, { new: true, runValidators: true }).select('-passwordHash');
  if (!user) return res.status(404).json({ error: 'User not found', code: 'ERR_NOT_FOUND' });
  res.json({ user });
}

async function auditLogs(req, res) {
  const { page, limit, skip } = paginationParams(req.query);
  const [data, total] = await Promise.all([AuditLog.find().sort({ timestamp: -1 }).skip(skip).limit(limit).lean(), AuditLog.countDocuments()]);
  res.json(paginated(data, page, limit, total));
}

module.exports = { listUsers, register, updateRole, banUser, auditLogs };
