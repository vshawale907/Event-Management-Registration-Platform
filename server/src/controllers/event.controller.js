const eventService = require('../services/event.service');
const { sendSuccess } = require('../utils/apiResponse');

const createEvent = async (req, res) => {
  const event = await eventService.createEvent(req.org._id, req.body);
  return sendSuccess(res, { event }, 201);
};

const listEvents = async (req, res) => {
  const result = await eventService.listOrgEvents(req.org._id, req.query);
  return sendSuccess(res, result);
};

module.exports = {
  createEvent,
  listEvents,
};
