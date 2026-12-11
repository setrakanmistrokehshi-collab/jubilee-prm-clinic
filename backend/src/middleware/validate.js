const xss = require('xss');

function clean(value) {
  if (typeof value === 'string') return xss(value.trim());
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]));
  }
  return value;
}

function validate(schema) {
  return (req, res, next) => {
    try {
      req.validated = schema.parse({
        body: clean(req.body || {}),
        query: clean(req.query || {}),
        params: req.params
      });
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = { validate, clean };
