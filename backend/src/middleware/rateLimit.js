const { ipKeyGenerator, rateLimit } = require('express-rate-limit');

const sendWhatsAppLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  keyGenerator: (req) => req.user?.id || ipKeyGenerator(req.ip),
  message: { error: 'WhatsApp send limit reached', code: 'ERR_RATE_LIMITED' }
});

const broadcastLimit = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => req.user?.id || ipKeyGenerator(req.ip),
  message: { error: 'Broadcast limit reached', code: 'ERR_RATE_LIMITED' }
});

const searchLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  message: { error: 'Search limit reached', code: 'ERR_RATE_LIMITED' }
});

module.exports = { sendWhatsAppLimit, broadcastLimit, searchLimit };
