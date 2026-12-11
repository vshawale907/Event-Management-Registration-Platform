const manageService = require('../services/manage.service');
const { sendSuccess } = require('../utils/apiResponse');

const getEventStats = async (req, res) => {
  const stats = await manageService.getEventStats(req.event);
  return sendSuccess(res, stats);
};

const listParticipants = async (req, res) => {
  const result = await manageService.listParticipants(req.event, req.query);
  return sendSuccess(res, result);
};

module.exports = {
  getEventStats,
  listParticipants,
};
