const authService = require('../services/auth.service');
const adminService = require('../services/admin.service');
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

const getPlatformStats = async (req, res) => {
  const stats = await adminService.getPlatformStats();
  return sendSuccess(res, stats);
};

const listOrgs = async (req, res) => {
  const result = await adminService.listOrganizations(req.query);
  return sendSuccess(res, result);
};

const toggleOrgActive = async (req, res) => {
  const organization = await adminService.setOrganizationActive(
    req.params.id,
    req.body.isActive,
    req.org._id
  );
  return sendSuccess(res, { organization });
};

const listEvents = async (req, res) => {
  const result = await adminService.listEvents(req.query);
  return sendSuccess(res, result);
};

const toggleEventTakedown = async (req, res) => {
  const event = await adminService.setEventTakedown(
    req.params.id,
    req.body.isTakenDown
  );
  return sendSuccess(res, { event });
};

module.exports = {
  login,
  getPlatformStats,
  listOrgs,
  toggleOrgActive,
  listEvents,
  toggleEventTakedown,
};
