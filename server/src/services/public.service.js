const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const RegistrationForm = require('../models/RegistrationForm');
const LandingPage = require('../models/LandingPage');
const AppError = require('../utils/AppError');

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

  return {
    event,
    tickets,
    form: form ? { fields: form.fields } : { fields: [] },
    landing,
  };
};

module.exports = {
  getPublicEventBySlug,
};
