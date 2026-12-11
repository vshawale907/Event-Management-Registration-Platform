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

const getEvent = (req, res) => {
  return sendSuccess(res, { event: req.event });
};

const updateEvent = async (req, res) => {
  const event = await eventService.updateEvent(req.event, req.body);
  return sendSuccess(res, { event });
};

const uploadMedia = async (req, res) => {
  const event = await eventService.uploadEventMedia(req.event, req.files);
  return sendSuccess(res, { event });
};

const deleteEvent = async (req, res) => {
  await eventService.deleteEvent(req.event);
  return sendSuccess(res, { message: 'Event deleted successfully' });
};

const updateEventStatus = async (req, res) => {
  const event = await eventService.updateEventStatus(req.event, req.body.action);
  return sendSuccess(res, { event });
};

module.exports = {
  createEvent,
  listEvents,
  getEvent,
  updateEvent,
  uploadMedia,
  deleteEvent,
  updateEventStatus,
};
