const mongoose = require('mongoose');
const Organization = require('../models/Organization');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/regex');

const getPlatformStats = async () => {
  const [orgAgg, eventAgg, totalRegistrations, topEvents] = await Promise.all([
    Organization.aggregate([
      { $match: { role: 'org' } },
      {
        $group: {
          _id: null,
          totalOrgs: { $sum: 1 },
          activeOrgs: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] },
          },
          inactiveOrgs: {
            $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] },
          },
        },
      },
    ]),
    Event.aggregate([
      {
        $group: {
          _id: null,
          totalEvents: { $sum: 1 },
          draftEvents: {
            $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] },
          },
          publishedEvents: {
            $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] },
          },
          closedEvents: {
            $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] },
          },
          cancelledEvents: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
          },
          takenDownEvents: {
            $sum: { $cond: [{ $eq: ['$isTakenDown', true] }, 1, 0] },
          },
        },
      },
    ]),
    Registration.countDocuments(),
    Event.find()
      .sort({ registrationsCount: -1, createdAt: -1 })
      .limit(5)
      .select('name slug status isTakenDown registrationsCount date org')
      .populate('org', 'name email'),
  ]);

  const orgStats = orgAgg[0] || {
    totalOrgs: 0,
    activeOrgs: 0,
    inactiveOrgs: 0,
  };

  const eventStats = eventAgg[0] || {
    totalEvents: 0,
    draftEvents: 0,
    publishedEvents: 0,
    closedEvents: 0,
    cancelledEvents: 0,
    takenDownEvents: 0,
  };

  return {
    organizations: {
      total: orgStats.totalOrgs,
      active: orgStats.activeOrgs,
      inactive: orgStats.inactiveOrgs,
    },
    events: {
      total: eventStats.totalEvents,
      draft: eventStats.draftEvents,
      published: eventStats.publishedEvents,
      closed: eventStats.closedEvents,
      cancelled: eventStats.cancelledEvents,
      takenDown: eventStats.takenDownEvents,
    },
    totalRegistrations,
    topEvents,
  };
};

const listOrganizations = async ({ search, isActive, page = 1, limit = 20 }) => {
  const filter = { role: 'org' };

  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const skip = (page - 1) * limit;

  const [orgs, total] = await Promise.all([
    Organization.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Organization.countDocuments(filter),
  ]);

  const orgIds = orgs.map((o) => o._id);
  const eventCounts =
    orgIds.length > 0
      ? await Event.aggregate([
          { $match: { org: { $in: orgIds } } },
          { $group: { _id: '$org', count: { $sum: 1 } } },
        ])
      : [];

  const countMap = new Map(eventCounts.map((c) => [c._id.toString(), c.count]));
  const organizations = orgs.map((org) => ({
    ...org.toJSON(),
    eventsCount: countMap.get(org._id.toString()) || 0,
  }));

  return {
    organizations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const setOrganizationActive = async (orgId, isActive, currentAdminId) => {
  if (!mongoose.isValidObjectId(orgId)) {
    throw new AppError(400, 'Invalid organization ID');
  }

  const organization = await Organization.findById(orgId);
  if (!organization) {
    throw new AppError(404, 'Organization not found');
  }

  if (
    organization._id.equals(currentAdminId) ||
    organization.role === 'admin'
  ) {
    throw new AppError(400, 'Cannot modify active state of an administrator account');
  }

  organization.isActive = isActive;
  await organization.save();

  return organization;
};

const listEvents = async ({
  status,
  isTakenDown,
  search,
  page = 1,
  limit = 20,
}) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }
  if (isTakenDown !== undefined) {
    filter.isTakenDown = isTakenDown;
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { name: pattern },
      { slug: pattern },
      { category: pattern },
      { venue: pattern },
    ];
  }

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('org', 'name email isActive'),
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

const setEventTakedown = async (eventId, isTakenDown) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new AppError(400, 'Invalid event ID');
  }

  const event = await Event.findById(eventId).populate('org', 'name email isActive');
  if (!event) {
    throw new AppError(404, 'Event not found');
  }

  event.isTakenDown = isTakenDown;
  await event.save();

  return event;
};

module.exports = {
  getPlatformStats,
  listOrganizations,
  setOrganizationActive,
  listEvents,
  setEventTakedown,
};
