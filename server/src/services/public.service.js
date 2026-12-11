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

const serializePublicEvent = (event) => ({
  _id: event._id,
  name: event.name,
  slug: event.slug,
  description: event.description,
  category: event.category,
  date: event.date,
  startTime: event.startTime,
  endTime: event.endTime,
  venue: event.venue,
  mode: event.mode,
  organizer: event.organizer,
  contact: event.contact,
  banner: event.banner,
  logo: event.logo,
  images: event.images,
  videoUrl: event.videoUrl,
  status: event.status,
  organization: {
    name: event.org.name,
    logo: event.org.logo,
    description: event.org.description,
  },
});

const serializePublicTickets = (ticketsWithAvailability) =>
  ticketsWithAvailability.map((ticket) => ({
    _id: ticket._id,
    name: ticket.name,
    description: ticket.description,
    remaining: ticket.remaining,
    isSoldOut: ticket.isSoldOut,
  }));

const serializePublicLanding = (landing) => {
  if (!landing) {
    return null;
  }

  const enabledSections = (landing.sections || [])
    .filter((section) => section.enabled !== false)
    .sort((a, b) => a.order - b.order);

  return {
    template: landing.template,
    theme: landing.theme,
    hero: landing.hero,
    highlights: landing.highlights,
    sections: enabledSections,
  };
};

const getPublicEventBySlug = async (slug) => {
  const normalizedSlug = String(slug || '').trim().toLowerCase();
  const event = await Event.findOne({ slug: normalizedSlug }).populate(
    'org',
    'name logo description isActive'
  );

  if (!event || event.status === 'draft' || event.isTakenDown || !event.org || !event.org.isActive) {
    throw new AppError(404, 'Event not found');
  }

  const [tickets, form, landing] = await Promise.all([
    TicketCategory.find({ event: event._id }).sort({ createdAt: 1 }),
    RegistrationForm.findOne({ event: event._id }),
    LandingPage.findOne({ event: event._id }),
  ]);

  const { ticketsWithAvailability, registration } =
    computeRegistrationAvailability(event, tickets);

  const formFields = form
    ? [...form.fields].sort((a, b) => a.order - b.order)
    : [];

  return {
    event: serializePublicEvent(event),
    tickets: serializePublicTickets(ticketsWithAvailability),
    registration,
    form: { fields: formFields },
    landing: serializePublicLanding(landing),
  };
};

module.exports = {
  computeRegistrationAvailability,
  getPublicEventBySlug,
};
