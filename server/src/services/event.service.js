const Event = require('../models/Event');

const createEvent = async (orgId, payload) => {
  const event = await Event.create({
    ...payload,
    org: orgId,
    status: 'draft',
  });

  return event;
};

module.exports = {
  createEvent,
};
