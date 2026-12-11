const mongoose = require('mongoose');
const TicketCategory = require('../models/TicketCategory');
const RegistrationForm = require('../models/RegistrationForm');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/regex');

const getEventStats = async (event) => {
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [tickets, recent24h, recent7d] = await Promise.all([
    TicketCategory.find({ event: event._id }).sort({ createdAt: 1 }),
    Registration.countDocuments({ event: event._id, createdAt: { $gte: since24h } }),
    Registration.countDocuments({ event: event._id, createdAt: { $gte: since7d } }),
  ]);

  let totalAllocatedTickets = 0;
  let totalSold = 0;

  const ticketBreakdown = tickets.map((t) => {
    const sold = t.sold || 0;
    const remaining = Math.max(0, t.quantity - sold);
    totalAllocatedTickets += t.quantity;
    totalSold += sold;

    return {
      _id: t._id,
      name: t.name,
      quantity: t.quantity,
      sold,
      remaining,
      percentSold: t.quantity > 0 ? Math.round((sold / t.quantity) * 100) : 0,
    };
  });

  const totalRegistrations = event.registrationsCount ?? totalSold;
  const maxRegistrations = event.maxRegistrations ?? null;

  const ticketRemaining = Math.max(0, totalAllocatedTickets - totalSold);
  const eventCapRemaining =
    maxRegistrations !== null
      ? Math.max(0, maxRegistrations - totalRegistrations)
      : ticketRemaining;
  const remainingSeats = Math.min(ticketRemaining, eventCapRemaining);

  const effectiveCapacity =
    maxRegistrations !== null ? maxRegistrations : totalAllocatedTickets;
  const capacityUtilizationPercent =
    effectiveCapacity > 0
      ? Math.round((totalRegistrations / effectiveCapacity) * 100)
      : 0;

  return {
    event: {
      _id: event._id,
      name: event.name,
      slug: event.slug || null,
      status: event.status,
    },
    totals: {
      totalRegistrations,
      maxRegistrations,
      totalAllocatedTickets,
      remainingSeats,
      capacityUtilizationPercent,
      registrationsLast24h: recent24h,
      registrationsLast7d: recent7d,
    },
    ticketBreakdown,
  };
};

const buildParticipantFilter = (eventId, { search, ticket, from, to } = {}) => {
  const filter = { event: eventId };

  if (ticket) {
    filter.ticketCategory = ticket;
  }

  if (from || to) {
    filter.createdAt = {};
    if (from) {
      filter.createdAt.$gte = from;
    }
    if (to) {
      filter.createdAt.$lte = to;
    }
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { 'participant.name': pattern },
      { 'participant.email': pattern },
      { 'participant.phone': pattern },
      { registrationId: pattern },
    ];
  }

  return filter;
};

const listParticipants = async (event, { search, ticket, from, to, page = 1, limit = 20 }) => {
  const filter = buildParticipantFilter(event._id, { search, ticket, from, to });
  const skip = (page - 1) * limit;

  const [participants, total] = await Promise.all([
    Registration.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('ticketCategory', 'name'),
    Registration.countDocuments(filter),
  ]);

  return {
    participants,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getParticipantDetail = async (event, regId) => {
  const identifier = String(regId || '').trim();
  const query = mongoose.isValidObjectId(identifier)
    ? { _id: identifier, event: event._id }
    : { registrationId: identifier.toUpperCase(), event: event._id };

  const [participant, form] = await Promise.all([
    Registration.findOne(query).populate('ticketCategory', 'name description'),
    RegistrationForm.findOne({ event: event._id }).select('fields'),
  ]);

  if (!participant) {
    throw new AppError(404, 'Participant registration not found');
  }

  return {
    participant,
    formFields: form
      ? [...form.fields].sort((a, b) => a.order - b.order)
      : [],
  };
};

module.exports = {
  getEventStats,
  buildParticipantFilter,
  listParticipants,
  getParticipantDetail,
};
