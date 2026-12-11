const crypto = require('crypto');

function getAllowedOrigins() {
  const configuredOrigins = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  return configuredOrigins.split(',').map((item) => item.trim()).filter(Boolean);
}

function rejectMongoOperators(req, res, next) {
  const forbidden = /^(?:\$|.*\.\$)/;
  function inspect(value) {
    if (!value || typeof value !== 'object') return;
    for (const [key, item] of Object.entries(value)) {
      if (forbidden.test(key)) {
        const error = new Error('MongoDB operator keys are not allowed');
        error.status = 400;
        error.code = 'ERR_INVALID_INPUT';
        throw error;
      }
      inspect(item);
    }
  }
  try {
    inspect(req.body);
    inspect(req.query);
    next();
  } catch (error) {
    next(error);
  }
}

function originGuard(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || req.path.startsWith('/api/webhooks/')) return next();
  const origin = req.get('origin');
  const allowed = getAllowedOrigins();
  if (origin && allowed.includes(origin)) return next();
  return res.status(403).json({ error: 'Request origin not allowed' });
}

function forceHttps(req, res, next) {
  const forwardedProto = req.get('x-forwarded-proto');
  const isHttps = req.secure || forwardedProto?.split(',')[0].trim() === 'https';
  if (process.env.NODE_ENV !== 'production' || isHttps) return next();
  return res.status(403).json({ error: 'HTTPS is required', code: 'ERR_HTTPS_REQUIRED' });
}

function verifyWebhookSignature(req, res, next) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return res.status(503).json({ error: 'Webhook signature verification is not configured' });
  const signature = req.get('x-hub-signature-256') || '';
  const expected = `sha256=${crypto.createHmac('sha256', secret).update(req.rawBody || Buffer.alloc(0)).digest('hex')}`;
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) {
    return res.status(401).json({ error: 'Invalid webhook signature' });
  }
  next();
}

module.exports = { getAllowedOrigins, originGuard, verifyWebhookSignature, forceHttps, rejectMongoOperators };
