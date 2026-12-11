const manageService = require('../services/manage.service');
const { sendSuccess } = require('../utils/apiResponse');

const getEventStats = async (req, res) => {
  const stats = await manageService.getEventStats(req.event);
  return sendSuccess(res, stats);
};

module.exports = {
  getEventStats,
};
