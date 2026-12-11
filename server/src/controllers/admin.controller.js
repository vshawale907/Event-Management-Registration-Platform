const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/apiResponse');
const { setAuthCookie } = require('../utils/jwt');

const login = async (req, res) => {
  const { organization, token } = await authService.loginOrganization({
    ...req.body,
    allowedRoles: ['admin'],
  });

  setAuthCookie(res, token);

  return sendSuccess(res, { admin: organization });
};

module.exports = {
  login,
};
