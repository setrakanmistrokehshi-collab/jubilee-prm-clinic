const crypto = require('crypto');

const algorithm = 'aes-256-gcm';

function key() {
  const value = process.env.ENCRYPTION_KEY;
  if (!value || !/^[a-f\d]{64}$/i.test(value)) throw new Error('ENCRYPTION_KEY must be a 64-character hex value');
  return Buffer.from(value, 'hex');
}

function encryptField(value) {
  if (!value) return value;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, key(), iv);
  const encrypted = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
  return `${iv.toString('hex')}:${cipher.getAuthTag().toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptField(value) {
  if (!value || !value.includes(':')) return value;
  const [ivHex, tagHex, encryptedHex] = value.split(':');
  const decipher = crypto.createDecipheriv(algorithm, key(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(encryptedHex, 'hex')), decipher.final()]).toString('utf8');
}

function hashPhone(value) {
  return crypto.createHmac('sha256', key()).update(String(value).replace(/\D/g, '')).digest('hex');
}

module.exports = { encryptField, decryptField, hashPhone };
