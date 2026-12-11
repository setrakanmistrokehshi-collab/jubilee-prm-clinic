const sanitizeHtml = require('sanitize-html');

function cleanText(value) {
  return sanitizeHtml(String(value || ''), {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'discard'
  }).trim();
}

function normalizePhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.startsWith('234') ? digits : `234${digits.replace(/^0/, '')}`;
}

module.exports = { cleanText, normalizePhone };
