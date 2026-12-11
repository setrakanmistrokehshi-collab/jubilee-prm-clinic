const { randomUUID } = require('crypto');

function createUploadName(originalName) {
  const extension = (originalName || '').toLowerCase().split('.').pop();
  return `${randomUUID()}.${extension}`;
}

module.exports = { createUploadName };
