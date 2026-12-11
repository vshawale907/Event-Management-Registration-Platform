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

const getParticipantDetail = async (req, res) => {
  const detail = await manageService.getParticipantDetail(
    req.event,
    req.params.regId
  );
  return sendSuccess(res, detail);
};

module.exports = {
  getEventStats,
  listParticipants,
  getParticipantDetail,
};
