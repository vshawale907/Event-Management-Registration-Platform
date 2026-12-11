const env = require('../config/env');
const authService = require('../services/auth.service');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Verify JWT from httpOnly cookie, ensure org exists and is active, and attach req.org.
 */
const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME];
  const organization = await authService.getOrganizationFromToken(token);
  req.org = organization;
  return next();
});

/**
 * Restrict route access to specific organization roles (e.g. 'org', 'admin').
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.org) {
    return next(new AppError(401, 'Authentication required'));
  }

  if (!roles.includes(req.org.role)) {
    return next(new AppError(403, 'Insufficient permissions'));
  }

  return next();
};

module.exports = {
  requireAuth,
  requireRole,
};
