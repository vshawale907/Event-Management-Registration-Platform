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

const exportParticipants = async (req, res) => {
  const { csv, filename } = await manageService.exportParticipantsCsv(
    req.event,
    req.query
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(csv);
};

const getRegistrationTimeline = async (req, res) => {
  const result = await manageService.getRegistrationTimeline(req.event, req.query);
  return sendSuccess(res, result);
};

module.exports = {
  getEventStats,
  listParticipants,
  getParticipantDetail,
  exportParticipants,
  getRegistrationTimeline,
};
