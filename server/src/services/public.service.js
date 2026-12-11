const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const RegistrationForm = require('../models/RegistrationForm');
const LandingPage = require('../models/LandingPage');
const AppError = require('../utils/AppError');

const computeRegistrationAvailability = (event, tickets, now = new Date()) => {
  const ticketsWithAvailability = tickets.map((ticket) => {
    const remaining = Math.max(0, ticket.quantity - (ticket.sold || 0));
    return {
      ...ticket.toObject(),
      remaining,
      isSoldOut: remaining === 0,
    };
  });

  const totalTicketRemaining = ticketsWithAvailability.reduce(
    (sum, t) => sum + t.remaining,
    0
  );

  const hasEventCap =
    event.maxRegistrations !== null && event.maxRegistrations !== undefined;
  const eventCapRemaining = hasEventCap
    ? Math.max(0, event.maxRegistrations - (event.registrationsCount || 0))
    : totalTicketRemaining;

  const remainingSeats = Math.min(eventCapRemaining, totalTicketRemaining);

  let state = 'open';
  let isOpen = true;

  if (event.status === 'cancelled') {
    state = 'cancelled';
    isOpen = false;
  } else if (event.status === 'closed') {
    state = 'closed';
    isOpen = false;
  } else if (event.status !== 'published') {
    state = event.status;
    isOpen = false;
  } else if (
    event.registrationStart &&
    now.getTime() < new Date(event.registrationStart).getTime()
  ) {
    state = 'upcoming';
    isOpen = false;
  } else if (
    event.registrationEnd &&
    now.getTime() > new Date(event.registrationEnd).getTime()
  ) {
    state = 'ended';
    isOpen = false;
  } else if (remainingSeats <= 0) {
    state = 'sold_out';
    isOpen = false;
  }

  return {
    ticketsWithAvailability,
    registration: {
      state,
      isOpen,
      remainingSeats,
      registrationStart: event.registrationStart,
      registrationEnd: event.registrationEnd,
      maxRegistrations: event.maxRegistrations,
    },
  };
};

const getPublicEventBySlug = async (slug) => {
  const normalizedSlug = String(slug || '').trim().toLowerCase();
  const event = await Event.findOne({ slug: normalizedSlug }).populate(
    'org',
    'name logo description isActive'
  );

  if (!event) {
    throw new AppError(404, 'Event not found');
  }

  const [tickets, form, landing] = await Promise.all([
    TicketCategory.find({ event: event._id }).sort({ createdAt: 1 }),
    RegistrationForm.findOne({ event: event._id }),
    LandingPage.findOne({ event: event._id }),
  ]);

  const { ticketsWithAvailability, registration } =
    computeRegistrationAvailability(event, tickets);

  return {
    event,
    tickets: ticketsWithAvailability,
    registration,
    form: form ? { fields: form.fields } : { fields: [] },
    landing,
  };
};

module.exports = {
  computeRegistrationAvailability,
  getPublicEventBySlug,
};
