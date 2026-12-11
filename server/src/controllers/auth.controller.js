const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/apiResponse');
const { setAuthCookie } = require('../utils/jwt');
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

module.exports = {
  signup,
  login,
};
