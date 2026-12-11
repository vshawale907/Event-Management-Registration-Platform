const Event = require('../models/Event');
const { escapeRegex } = require('../utils/regex');

const createEvent = async (orgId, payload) => {
  const event = await Event.create({
    ...payload,
    org: orgId,
    status: 'draft',
  });

  return event;
};

const listOrgEvents = async (orgId, { status, search, page = 1, limit = 20 }) => {
  const filter = { org: orgId };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { category: pattern }, { venue: pattern }];
  }

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Event.countDocuments(filter),
  ]);

  return {
    events,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

module.exports = {
  createEvent,
  listOrgEvents,
};
