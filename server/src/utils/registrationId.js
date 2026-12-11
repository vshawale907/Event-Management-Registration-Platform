const crypto = require('crypto');

// 32-character unambiguous alphabet (omits 0, O, 1, I) so 256 % 32 === 0 (zero modulo bias)
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ID_LENGTH = 6;

const generateRegistrationId = () => {
  const bytes = crypto.randomBytes(ID_LENGTH);
  let code = '';

  for (let i = 0; i < ID_LENGTH; i += 1) {
    code += ALPHABET[bytes[i] & 31];
  }

  return `EVT-${code}`;
};

module.exports = {
  generateRegistrationId,
};
