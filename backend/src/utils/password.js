const argon2 = require('argon2');

const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 4
};

async function hashPassword(password) {
  return argon2.hash(password, ARGON2_OPTIONS);
}

async function verifyPassword(password, passwordHash) {
  if (!passwordHash.startsWith('$argon2id$')) return false;
  return argon2.verify(passwordHash, password);
}

async function needsPasswordRehash(passwordHash) {
  return false;
}

module.exports = { hashPassword, verifyPassword, needsPasswordRehash };
