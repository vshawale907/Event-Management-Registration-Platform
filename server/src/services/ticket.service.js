const mongoose = require('mongoose');
const TicketCategory = require('../models/TicketCategory');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/regex');

const findOwnedTicket = async (eventId, ticketId) => {
  if (!mongoose.isValidObjectId(ticketId)) {
    throw new AppError(400, 'Invalid ticket category ID');
  }

  const ticket = await TicketCategory.findOne({ _id: ticketId, event: eventId });
  if (!ticket) {
    throw new AppError(404, 'Ticket category not found');
  }

  return ticket;
};

const ensureUniqueTicketName = async (eventId, name, excludeTicketId = null) => {
  const filter = {
    event: eventId,
    name: new RegExp(`^${escapeRegex(name)}$`, 'i'),
  };
  if (excludeTicketId) {
    filter._id = { $ne: excludeTicketId };
  }

  const duplicate = await TicketCategory.findOne(filter).select('_id');
  if (duplicate) {
    throw new AppError(409, `A ticket category named "${name}" already exists for this event`);
  }
};

const getTotalAllocatedQuantity = async (eventId, excludeTicketId = null) => {
  const match = { event: eventId };
  if (excludeTicketId) {
    match._id = { $ne: excludeTicketId };
  }

  const result = await TicketCategory.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: '$quantity' } } },
  ]);

  return result[0]?.total || 0;
};

const ensureWithinEventMaxLimit = async (event, nextQuantity, excludeTicketId = null) => {
  if (event.maxRegistrations === null || event.maxRegistrations === undefined) {
    return;
  }

  const existingAllocated = await getTotalAllocatedQuantity(event._id, excludeTicketId);
  const projectedTotal = existingAllocated + nextQuantity;

  if (projectedTotal > event.maxRegistrations) {
    throw new AppError(
      400,
      `Total ticket quantity (${projectedTotal}) exceeds event maxRegistrations (${event.maxRegistrations})`
    );
  }
};

const listTickets = async (event) => {
  const tickets = await TicketCategory.find({ event: event._id }).sort({ createdAt: 1 });
  const totalAllocated = tickets.reduce((sum, t) => sum + t.quantity, 0);

  return {
    tickets,
    settings: {
      registrationStart: event.registrationStart,
      registrationEnd: event.registrationEnd,
      maxRegistrations: event.maxRegistrations,
      totalAllocated,
    },
  };
};

const createTicket = async (event, payload) => {
  await ensureUniqueTicketName(event._id, payload.name);
  await ensureWithinEventMaxLimit(event, payload.quantity);

  const ticket = await TicketCategory.create({
    ...payload,
    event: event._id,
    sold: 0,
  });

  return ticket;
};

const updateTicket = async (event, ticketId, payload) => {
  const ticket = await findOwnedTicket(event._id, ticketId);

  if (payload.name !== undefined && payload.name.toLowerCase() !== ticket.name.toLowerCase()) {
    await ensureUniqueTicketName(event._id, payload.name, ticket._id);
  }

  if (payload.quantity !== undefined && payload.quantity < ticket.sold) {
    throw new AppError(
      400,
      `Ticket quantity (${payload.quantity}) cannot be less than sold tickets (${ticket.sold})`
    );
  }

  if (payload.quantity !== undefined) {
    await ensureWithinEventMaxLimit(event, payload.quantity, ticket._id);
  }

  if (payload.name !== undefined) {
    ticket.name = payload.name;
  }
  if (payload.description !== undefined) {
    ticket.description = payload.description;
  }
  if (payload.quantity !== undefined) {
    ticket.quantity = payload.quantity;
  }

  await ticket.save();
  return ticket;
};

const deleteTicket = async (event, ticketId) => {
  const ticket = await findOwnedTicket(event._id, ticketId);

  if (ticket.sold > 0) {
    throw new AppError(400, 'Cannot delete a ticket category that already has registrations');
  }

  const hasRegistrations = await Registration.exists({ ticketCategory: ticket._id });
  if (hasRegistrations) {
    throw new AppError(400, 'Cannot delete a ticket category that already has registrations');
  }

  await TicketCategory.deleteOne({ _id: ticket._id });
};

module.exports = {
  getTotalAllocatedQuantity,
  listTickets,
  createTicket,
  updateTicket,
  deleteTicket,
};
