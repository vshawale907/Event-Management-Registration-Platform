const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const { generateRegistrationId } = require('../utils/registrationId');

const MAX_ID_ATTEMPTS = 5;

const reserveSeatAtomically = async (eventId, ticketCategoryId) => {
  const reservedTicket = await TicketCategory.findOneAndUpdate(
    {
      _id: ticketCategoryId,
      event: eventId,
      $expr: { $lt: ['$sold', '$quantity'] },
    },
    { $inc: { sold: 1 } },
    { new: true }
  );

  if (!reservedTicket) {
    const ticketExists = await TicketCategory.exists({
      _id: ticketCategoryId,
      event: eventId,
    });
    if (!ticketExists) {
      throw new AppError(404, 'Ticket category not found for this event');
    }
    throw new AppError(409, 'Selected ticket category is sold out');
  }

  const reservedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',
      isTakenDown: false,
      $or: [
        { maxRegistrations: null },
        { maxRegistrations: { $exists: false } },
        { $expr: { $lt: ['$registrationsCount', '$maxRegistrations'] } },
      ],
    },
    { $inc: { registrationsCount: 1 } },
    { new: true }
  );

  if (!reservedEvent) {
    await TicketCategory.updateOne(
      { _id: reservedTicket._id, sold: { $gt: 0 } },
      { $inc: { sold: -1 } }
    );
    throw new AppError(
      409,
      'Event has reached maximum registration capacity or is no longer open'
    );
  }

  return { reservedTicket, reservedEvent };
};

const releaseReservedSeat = async (eventId, ticketCategoryId) => {
  await Promise.all([
    TicketCategory.updateOne(
      { _id: ticketCategoryId, sold: { $gt: 0 } },
      { $inc: { sold: -1 } }
    ),
    Event.updateOne(
      { _id: eventId, registrationsCount: { $gt: 0 } },
      { $inc: { registrationsCount: -1 } }
    ),
  ]);
};

const isDuplicateRegistrationIdError = (err) =>
  err &&
  err.code === 11000 &&
  Boolean(err.keyPattern?.registrationId || /registrationId/.test(err.message || ''));

const isDuplicateEmailError = (err) =>
  err &&
  err.code === 11000 &&
  Boolean(
    err.keyPattern?.['participant.email'] ||
      /participant\.email/.test(err.message || '')
  );

const createRegistrationRecord = async ({
  eventId,
  ticketCategoryId,
  answers,
  participant,
}) => {
  for (let attempt = 0; attempt < MAX_ID_ATTEMPTS; attempt += 1) {
    const registrationId = generateRegistrationId();
    try {
      const registration = await Registration.create({
        event: eventId,
        ticketCategory: ticketCategoryId,
        registrationId,
        answers,
        participant,
      });
      return registration;
    } catch (err) {
      if (isDuplicateRegistrationIdError(err)) {
        continue;
      }
      if (isDuplicateEmailError(err)) {
        throw new AppError(409, 'This email is already registered for this event');
      }
      throw err;
    }
  }

  throw new AppError(500, 'Could not generate a unique registration ID. Please retry.');
};

module.exports = {
  reserveSeatAtomically,
  releaseReservedSeat,
  createRegistrationRecord,
};
