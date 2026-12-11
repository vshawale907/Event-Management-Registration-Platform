const QRCode = require('qrcode');
const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const RegistrationForm = require('../models/RegistrationForm');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const { generateRegistrationId } = require('../utils/registrationId');
const { validateDynamicAnswers } = require('../validators/registration.validator');
const emailService = require('./email.service');

const MAX_ID_ATTEMPTS = 5;

const assertEventAcceptingRegistrations = (event, now = new Date()) => {
  if (!event || event.status === 'draft' || event.isTakenDown || !event.org || !event.org.isActive) {
    throw new AppError(404, 'Event not found');
  }

  if (event.status === 'cancelled') {
    throw new AppError(400, 'This event has been cancelled');
  }

  if (event.status === 'closed') {
    throw new AppError(400, 'Registrations are closed for this event');
  }

  if (event.status !== 'published') {
    throw new AppError(400, 'Event is not accepting registrations');
  }

  if (
    event.registrationStart &&
    now.getTime() < new Date(event.registrationStart).getTime()
  ) {
    throw new AppError(400, 'Registrations have not opened yet');
  }

  if (
    event.registrationEnd &&
    now.getTime() > new Date(event.registrationEnd).getTime()
  ) {
    throw new AppError(400, 'Registration window has ended');
  }
};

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

const registerForEvent = async (slug, { ticketCategoryId, answers: rawAnswers }) => {
  const normalizedSlug = String(slug || '').trim().toLowerCase();
  const event = await Event.findOne({ slug: normalizedSlug }).populate(
    'org',
    'name logo isActive'
  );

  assertEventAcceptingRegistrations(event);

  const form = await RegistrationForm.findOne({ event: event._id });
  const { answers, participant } = validateDynamicAnswers(
    form?.fields || [],
    rawAnswers
  );

  const alreadyRegistered = await Registration.exists({
    event: event._id,
    'participant.email': participant.email,
  });
  if (alreadyRegistered) {
    throw new AppError(409, 'This email is already registered for this event');
  }

  const { reservedTicket } = await reserveSeatAtomically(event._id, ticketCategoryId);

  let registration;
  try {
    registration = await createRegistrationRecord({
      eventId: event._id,
      ticketCategoryId: reservedTicket._id,
      answers,
      participant,
    });
  } catch (err) {
    await releaseReservedSeat(event._id, reservedTicket._id);
    throw err;
  }

  // Fire-and-forget confirmation email so SMTP latency/failure never blocks registration
  void emailService.sendRegistrationConfirmation({
    registration,
    event,
    ticketCategory: reservedTicket,
    organization: event.org,
  });

  return {
    registration,
    event,
    ticketCategory: reservedTicket,
    organization: event.org,
  };
};

const serializeConfirmation = ({ registration, event, ticketCategory }) => ({
  registrationId: registration.registrationId,
  createdAt: registration.createdAt,
  participant: registration.participant,
  answers: registration.answers,
  ticketCategory: {
    _id: ticketCategory._id,
    name: ticketCategory.name,
    description: ticketCategory.description,
  },
  event: {
    _id: event._id,
    name: event.name,
    slug: event.slug,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    venue: event.venue,
    mode: event.mode,
    status: event.status,
    banner: event.banner,
    logo: event.logo,
    organizer: event.organizer,
    contact: event.contact,
  },
});

const getRegistrationConfirmation = async (registrationId) => {
  const normalizedId = String(registrationId || '').trim().toUpperCase();

  const registration = await Registration.findOne({ registrationId: normalizedId })
    .populate({
      path: 'event',
      populate: { path: 'org', select: 'name logo isActive' },
    })
    .populate('ticketCategory', 'name description');

  if (
    !registration ||
    !registration.event ||
    registration.event.isTakenDown ||
    !registration.event.org ||
    !registration.event.org.isActive
  ) {
    throw new AppError(404, 'Registration not found');
  }

  return serializeConfirmation({
    registration,
    event: registration.event,
    ticketCategory: registration.ticketCategory,
  });
};

const generateRegistrationQrTicket = async (registrationId) => {
  const confirmation = await getRegistrationConfirmation(registrationId);

  const payload = JSON.stringify({
    registrationId: confirmation.registrationId,
    eventId: confirmation.event._id.toString(),
    eventName: confirmation.event.name,
    ticketCategory: confirmation.ticketCategory?.name || '',
    participantName: confirmation.participant?.name || '',
  });

  const buffer = await QRCode.toBuffer(payload, {
    type: 'png',
    width: 320,
    margin: 2,
  });

  return {
    buffer,
    registrationId: confirmation.registrationId,
  };
};

module.exports = {
  assertEventAcceptingRegistrations,
  reserveSeatAtomically,
  releaseReservedSeat,
  createRegistrationRecord,
  registerForEvent,
  getRegistrationConfirmation,
  generateRegistrationQrTicket,
  serializeConfirmation,
};
