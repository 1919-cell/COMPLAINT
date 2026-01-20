const crypto = require('crypto');

function generateToken() {
  return crypto.randomBytes(8).toString('hex'); // 16-char token
}

module.exports = generateToken;
