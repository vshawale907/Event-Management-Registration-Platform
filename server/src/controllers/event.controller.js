const eventService = require('../services/event.service');
const { sendSuccess } = require('../utils/apiResponse');

const createEvent = async (req, res) => {
  const event = await eventService.createEvent(req.org._id, req.body);
  return sendSuccess(res, { event }, 201);
};

module.exports = {
  createEvent,
};
