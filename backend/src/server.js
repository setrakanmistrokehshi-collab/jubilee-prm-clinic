require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const webhookRoutes = require('./routes/webhookRoutes');
const patientRoutes = require('./routes/patients');
const doctorRoutes = require('./routes/doctors');
const appointmentRoutes = require('./routes/appointments');
const invoiceRoutes = require('./routes/invoices');
const messageRoutes = require('./routes/messages');
const campaignRoutes = require('./routes/campaigns');
const statsRoutes = require('./routes/stats');
const searchRoutes = require('./routes/search');
const reportRoutes = require('./routes/reports');
const adminRoutes = require('./routes/admin');
const { requireAuth } = require('./middleware/auth');
const { getAllowedOrigins, originGuard, forceHttps, rejectMongoOperators } = require('./middleware/security');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { connectDatabase } = require('./config/db');

const app = express();
const origins = getAllowedOrigins();
const port = Number(process.env.PORT || 4000);

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
app.use(forceHttps);
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  permissionsPolicy: { features: { camera: [], microphone: [], geolocation: [] } },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
      connectSrc: ["'self'", 'https://graph.facebook.com'],
      frameAncestors: ["'none'"]
    }
  }
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || origins.includes(origin)) return callback(null, true);
    const error = new Error('Origin not allowed by CORS');
    error.status = 403;
    return callback(error);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-CSRF-Token']
}));
app.use(express.json({
  limit: '1mb',
  verify(req, res, buffer) { req.rawBody = Buffer.from(buffer); }
}));
app.use(cookieParser());
app.use(rejectMongoOperators);
app.use(originGuard);
app.use('/api', rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 900000),
  limit: Number(process.env.RATE_LIMIT_MAX || 100),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests', code: 'ERR_RATE_LIMITED' }
}));

app.get('/api/health', (req, res) => res.json({
  status: 'ok',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
}));
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.post('/api/send', requireAuth, (req, res, next) => {
  req.url = '/send';
  messageRoutes(req, res, next);
});
app.post('/api/broadcast', requireAuth, (req, res, next) => {
  req.url = '/broadcast';
  campaignRoutes(req, res, next);
});
app.use('/api/webhook', webhookRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use(notFound);
app.use(errorHandler);

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters');
  }
  await connectDatabase();
  app.listen(port, () => console.log(`Jubilee Clinic PRM API listening on port ${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Server startup failed:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, start };
