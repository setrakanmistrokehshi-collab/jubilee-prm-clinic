function notFound(req, res) {
  res.status(404).json({ error: 'Route not found', code: 'ERR_NOT_FOUND' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ZodError') {
    return res.status(400).json({ error: 'Invalid request', code: 'ERR_VALIDATION', details: error.issues.map(({ path, message }) => ({ path: path.join('.'), message })) });
  }
  if (error.name === 'CastError') return res.status(400).json({ error: 'Invalid identifier' });
  if (error.code === 11000) return res.status(409).json({ error: 'A record with that value already exists', code: 'ERR_CONFLICT' });
  if (error.name === 'ValidationError') return res.status(400).json({ error: 'Validation failed', code: 'ERR_VALIDATION', details: Object.values(error.errors).map(({ message }) => message) });
  res.status(error.status || 500).json({ error: error.status ? error.message : 'Internal server error', code: error.code || 'ERR_SERVER' });
}

module.exports = { notFound, errorHandler };
