const express = require('express');
const { rateLimit } = require('express-rate-limit');
const auth = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const { validate } = require('../middleware/validate');
const { login } = require('../utils/schemas');
const admin = require('../controllers/adminController');
const isAdmin = require('../middleware/isAdmin');
const schemas = require('../utils/schemas');

const router = express.Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many login attempts', code: 'ERR_RATE_LIMITED' } });

router.post('/login', loginLimit, validate(login), asyncHandler(auth.login));
router.post('/register', requireAuth, isAdmin, validate(schemas.registerUser), asyncHandler(admin.register));
router.get('/me', requireAuth, asyncHandler(auth.me));
router.post('/logout', requireAuth, auth.logout);

module.exports = router;
