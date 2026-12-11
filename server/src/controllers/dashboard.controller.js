const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/apiResponse');

const getDashboard = async (req, res) => {
  const data = await dashboardService.getOrgDashboard(req.org._id);
  return sendSuccess(res, data);
};

module.exports = {
  getDashboard,
};
