const jwt = require('jsonwebtoken');
const env = require('../config/env');

const DURATION_UNITS_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const parseDurationMs = (expiresIn) => {
  if (typeof expiresIn === 'number') {
    return expiresIn * 1000;
  }
  const match = String(expiresIn).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  return amount * DURATION_UNITS_MS[unit];
};

const signAuthToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

const verifyAuthToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  path: '/',
  maxAge: parseDurationMs(env.JWT_EXPIRES_IN),
});

const setAuthCookie = (res, token) => {
  res.cookie(env.COOKIE_NAME, token, getCookieOptions());
};

const clearAuthCookie = (res) => {
  const { maxAge, ...options } = getCookieOptions();
  res.clearCookie(env.COOKIE_NAME, options);
};

module.exports = {
  signAuthToken,
  verifyAuthToken,
  getCookieOptions,
  setAuthCookie,
  clearAuthCookie,
};
