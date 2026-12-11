const { SignJWT, jwtVerify } = require('jose');
const { randomUUID } = require('crypto');
const User = require('../models/User');
const asyncHandler = require('./asyncHandler');

const COOKIE_NAME = 'jubilee_session';
const revokedTokens = new Set();

function signingKey() {
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

function sessionLifetimeSeconds() {
  const value = process.env.JWT_EXPIRES_IN || '7d';
  const match = /^(\d+)([dhm])$/.exec(value);
  if (!match) throw new Error('JWT_EXPIRES_IN must use d, h, or m');
  const multiplier = { d: 86400, h: 3600, m: 60 }[match[2]];
  return Number(match[1]) * multiplier;
}

function cookieOptions() {
  const sameSite = process.env.COOKIE_SAME_SITE || 'lax';
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
    sameSite: sameSite === 'none' ? 'none' : sameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  let claims;
  try {
    const result = await jwtVerify(token, signingKey(), {
      issuer: 'jubilee-clinic-prm',
      algorithms: ['HS256']
    });
    claims = result.payload;
  } catch {
    res.clearCookie(COOKIE_NAME, cookieOptions());
    return res.status(401).json({ error: 'Session expired; please sign in again' });
  }
  if (revokedTokens.has(claims.jti)) return res.status(401).json({ error: 'Session expired; please sign in again', code: 'ERR_SESSION_REVOKED' });
  const user = await User.findById(claims.sub).select('_id name email role doctorId isActive isBanned tokenVersion');
  if (!user || !user.isActive || user.isBanned || user.tokenVersion !== claims.version) {
    res.clearCookie(COOKIE_NAME, cookieOptions());
    return res.status(401).json({ error: 'Account unavailable' });
  }
  req.user = user;
  req.auth = claims;
  next();
});

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'Insufficient permissions' });
    next();
  };
}

async function issueSession(user, res) {
  const token = await new SignJWT({ role: user.role, version: user.tokenVersion || 0 })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(user.id)
    .setIssuer('jubilee-clinic-prm')
    .setIssuedAt()
    .setExpirationTime(`${sessionLifetimeSeconds()}s`)
    .setJti(randomUUID())
    .sign(signingKey());
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function revokeSession(req, res) {
  if (req.auth?.jti) revokedTokens.add(req.auth.jti);
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

module.exports = { requireAuth, allowRoles, issueSession, revokeSession, COOKIE_NAME, cookieOptions };
