const RegistrationForm = require('../models/RegistrationForm');

const DEFAULT_FORM_FIELDS = [
  {
    key: 'full_name',
    label: 'Full Name',
    type: 'text',
    required: true,
    options: [],
    placeholder: 'Enter your full name',
    validation: { minLength: 2, maxLength: 100 },
    order: 1,
  },
  {
    key: 'email',
    label: 'Email Address',
    type: 'email',
    required: true,
    options: [],
    placeholder: 'you@example.com',
    validation: {},
    order: 2,
  },
  {
    key: 'phone',
    label: 'Phone Number',
    type: 'phone',
    required: false,
    options: [],
    placeholder: '+91 9876543210',
    validation: {},
    order: 3,
  },
];

const seedDefaultForm = async (eventId) => {
  const form = await RegistrationForm.findOneAndUpdate(
    { event: eventId },
    { $setOnInsert: { event: eventId, fields: DEFAULT_FORM_FIELDS } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return form;
};

const getFormByEvent = async (eventId) => {
  const existing = await RegistrationForm.findOne({ event: eventId });
  if (existing) {
    return existing;
  }
  return seedDefaultForm(eventId);
};

const updateFormByEvent = async (eventId, fields) => {
  const orderedFields = [...fields].sort((a, b) => a.order - b.order);

  const form = await RegistrationForm.findOneAndUpdate(
    { event: eventId },
    { $set: { fields: orderedFields } },
    { upsert: true, new: true, runValidators: true }
  );
  return form;
};

module.exports = {
  DEFAULT_FORM_FIELDS,
  seedDefaultForm,
  getFormByEvent,
  updateFormByEvent,
};
