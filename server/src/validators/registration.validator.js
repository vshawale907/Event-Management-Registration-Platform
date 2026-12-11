const { z } = require('zod');
const AppError = require('../utils/AppError');

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

const registerBodySchema = z.object({
  ticketCategoryId: z
    .string({ required_error: 'Ticket category is required' })
    .trim()
    .regex(OBJECT_ID_REGEX, 'Invalid ticket category ID'),
  answers: z
    .record(z.any(), { invalid_type_error: 'Answers must be an object' })
    .optional()
    .default({}),
});

const isEmptyValue = (value) => {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return true;
  }
  if (Array.isArray(value) && value.length === 0) {
    return true;
  }
  return false;
};

const validateSingleFieldAnswer = (field, rawValue) => {
  const { key, label, type, required, options = [], validation = {} } = field;

  if (isEmptyValue(rawValue)) {
    if (required) {
      return { error: `${label} is required` };
    }
    return { value: type === 'checkbox' && options.length === 0 ? false : '' };
  }

  switch (type) {
    case 'text':
    case 'textarea': {
      if (typeof rawValue !== 'string') {
        return { error: `${label} must be text` };
      }
      const trimmed = rawValue.trim();
      if (validation.minLength !== undefined && trimmed.length < validation.minLength) {
        return { error: `${label} must be at least ${validation.minLength} characters` };
      }
      if (validation.maxLength !== undefined && trimmed.length > validation.maxLength) {
        return { error: `${label} cannot exceed ${validation.maxLength} characters` };
      }
      return { value: trimmed };
    }

    case 'email': {
      if (typeof rawValue !== 'string') {
        return { error: `${label} must be a valid email address` };
      }
      const trimmed = rawValue.trim().toLowerCase();
      if (!EMAIL_REGEX.test(trimmed)) {
        return { error: `${label} must be a valid email address` };
      }
      if (validation.minLength !== undefined && trimmed.length < validation.minLength) {
        return { error: `${label} must be at least ${validation.minLength} characters` };
      }
      if (validation.maxLength !== undefined && trimmed.length > validation.maxLength) {
        return { error: `${label} cannot exceed ${validation.maxLength} characters` };
      }
      return { value: trimmed };
    }

    case 'phone': {
      if (typeof rawValue !== 'string') {
        return { error: `${label} must be a valid phone number` };
      }
      const trimmed = rawValue.trim();
      if (!PHONE_REGEX.test(trimmed)) {
        return { error: `${label} must be a valid phone number` };
      }
      if (validation.minLength !== undefined && trimmed.length < validation.minLength) {
        return { error: `${label} must be at least ${validation.minLength} characters` };
      }
      if (validation.maxLength !== undefined && trimmed.length > validation.maxLength) {
        return { error: `${label} cannot exceed ${validation.maxLength} characters` };
      }
      return { value: trimmed };
    }

    case 'number': {
      const num = typeof rawValue === 'number' ? rawValue : Number(rawValue);
      if (typeof rawValue === 'boolean' || Number.isNaN(num) || !Number.isFinite(num)) {
        return { error: `${label} must be a valid number` };
      }
      if (validation.min !== undefined && num < validation.min) {
        return { error: `${label} must be at least ${validation.min}` };
      }
      if (validation.max !== undefined && num > validation.max) {
        return { error: `${label} cannot exceed ${validation.max}` };
      }
      return { value: num };
    }

    case 'dropdown':
    case 'radio': {
      if (typeof rawValue !== 'string' || !options.includes(rawValue.trim())) {
        return { error: `${label} must be one of: ${options.join(', ')}` };
      }
      return { value: rawValue.trim() };
    }

    case 'checkbox': {
      if (options.length > 0) {
        if (!Array.isArray(rawValue)) {
          return { error: `${label} must be a list of selected options` };
        }
        const cleaned = rawValue.map((item) => String(item).trim());
        const invalid = cleaned.find((item) => !options.includes(item));
        if (invalid) {
          return { error: `Invalid option "${invalid}" for ${label}` };
        }
        if (required && cleaned.length === 0) {
          return { error: `${label} requires at least one selection` };
        }
        return { value: [...new Set(cleaned)] };
      }

      if (typeof rawValue !== 'boolean') {
        return { error: `${label} must be true or false` };
      }
      if (required && rawValue !== true) {
        return { error: `${label} must be checked` };
      }
      return { value: rawValue };
    }

    case 'date': {
      const parsedTime = Date.parse(String(rawValue));
      if (Number.isNaN(parsedTime)) {
        return { error: `${label} must be a valid date` };
      }
      return { value: new Date(parsedTime).toISOString() };
    }

    default:
      return { error: `Unsupported field type "${type}" for ${key}` };
  }
};

const extractParticipantSummary = (formFields, sanitizedAnswers) => {
  const emailField =
    formFields.find((f) => f.key === 'email') ||
    formFields.find((f) => f.type === 'email');

  const email = emailField ? String(sanitizedAnswers[emailField.key] || '').trim().toLowerCase() : '';

  const nameField =
    formFields.find((f) => f.key === 'full_name' || f.key === 'name') ||
    formFields.find(
      (f) =>
        (f.type === 'text' || f.type === 'textarea') &&
        /name/i.test(`${f.key} ${f.label}`)
    ) ||
    formFields.find((f) => f.type === 'text');

  const rawName = nameField ? String(sanitizedAnswers[nameField.key] || '').trim() : '';
  const name = rawName || (email ? email.split('@')[0] : '');

  const phoneField =
    formFields.find((f) => f.key === 'phone') ||
    formFields.find((f) => f.type === 'phone');

  const phone = phoneField ? String(sanitizedAnswers[phoneField.key] || '').trim() : '';

  return { name, email, phone };
};

const validateDynamicAnswers = (formFields, rawAnswers = {}) => {
  const errors = [];
  const sanitizedAnswers = {};

  const orderedFields = [...(formFields || [])].sort((a, b) => a.order - b.order);

  for (const field of orderedFields) {
    const result = validateSingleFieldAnswer(field, rawAnswers[field.key]);
    if (result.error) {
      errors.push({ field: `answers.${field.key}`, message: result.error });
    } else if (result.value !== undefined) {
      sanitizedAnswers[field.key] = result.value;
    }
  }

  const participant = extractParticipantSummary(orderedFields, sanitizedAnswers);

  if (!participant.email || !EMAIL_REGEX.test(participant.email)) {
    errors.push({
      field: 'answers.email',
      message: 'A valid participant email address is required',
    });
  }

  if (!participant.name) {
    errors.push({
      field: 'answers.full_name',
      message: 'Participant name is required',
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, 'Validation failed', errors);
  }

  return {
    answers: sanitizedAnswers,
    participant,
  };
};

module.exports = {
  registerBodySchema,
  validateDynamicAnswers,
};
