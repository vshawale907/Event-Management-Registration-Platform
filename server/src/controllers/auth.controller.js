const env = require('../config/env');
const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/apiResponse');
const { setAuthCookie, clearAuthCookie } = require('../utils/jwt');
const { toPublicUploadPath } = require('../middleware/upload');

const signup = async (req, res) => {
  const logo = toPublicUploadPath(req.file);

  const { organization, token } = await authService.signupOrganization({
    ...req.body,
    logo,
  });

  setAuthCookie(res, token);

  return sendSuccess(res, { organization }, 201);
};

const login = async (req, res) => {
  const { organization, token } = await authService.loginOrganization(req.body);

  setAuthCookie(res, token);

  return sendSuccess(res, { organization });
};

const logout = (req, res) => {
  clearAuthCookie(res);
  return sendSuccess(res, { message: 'Logged out successfully' });
};

const me = async (req, res) => {
  const organization =
    req.org || (await authService.getOrganizationFromToken(req.cookies?.[env.COOKIE_NAME]));
  return sendSuccess(res, { organization });
};

module.exports = {
  signup,
  login,
  logout,
  me,
};
