const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const isDangerousKey = (key) =>
  DANGEROUS_KEYS.has(key) || key.startsWith('$') || key.includes('.');

/**
 * Recursively strip MongoDB operator keys, prototype-pollution keys, and null bytes.
 */
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return value.replace(/\0/g, '');
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value !== null && typeof value === 'object') {
    const cleaned = {};
    for (const [key, val] of Object.entries(value)) {
      if (isDangerousKey(key)) {
        continue;
      }
      cleaned[key] = sanitizeValue(val);
    }
    return cleaned;
  }

  return value;
};

const sanitizeRequest = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
};

module.exports = { sanitizeRequest, sanitizeValue };
