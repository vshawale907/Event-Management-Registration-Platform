import { EMAIL_REGEX, PHONE_REGEX } from './validators';

export const buildInitialDynamicAnswers = (fields = []) => {
  const initial = {};
  for (const field of fields) {
    if (field.type === 'checkbox') {
      initial[field.key] = (field.options || []).length > 0 ? [] : false;
    } else {
      initial[field.key] = '';
    }
  }
  return initial;
};

const isEmpty = (value) => {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  if (Array.isArray(value) && value.length === 0) return true;
  return false;
};

export const validateDynamicFieldAnswer = (field, rawValue) => {
  const { label, type, required, options = [], validation = {} } = field;

  if (isEmpty(rawValue)) {
    return required ? `${label} is required` : '';
  }

  switch (type) {
    case 'text':
    case 'textarea': {
      const trimmed = String(rawValue).trim();
      if (validation.minLength !== undefined && trimmed.length < validation.minLength) {
        return `${label} must be at least ${validation.minLength} characters`;
      }
      if (validation.maxLength !== undefined && trimmed.length > validation.maxLength) {
        return `${label} cannot exceed ${validation.maxLength} characters`;
      }
      return '';
    }

    case 'email': {
      const trimmed = String(rawValue).trim();
      if (!EMAIL_REGEX.test(trimmed)) {
        return `${label} must be a valid email address`;
      }
      if (validation.minLength !== undefined && trimmed.length < validation.minLength) {
        return `${label} must be at least ${validation.minLength} characters`;
      }
      if (validation.maxLength !== undefined && trimmed.length > validation.maxLength) {
        return `${label} cannot exceed ${validation.maxLength} characters`;
      }
      return '';
    }

    case 'phone': {
      const trimmed = String(rawValue).trim();
      if (!PHONE_REGEX.test(trimmed)) {
        return `${label} must be a valid phone number`;
      }
      if (validation.minLength !== undefined && trimmed.length < validation.minLength) {
        return `${label} must be at least ${validation.minLength} characters`;
      }
      if (validation.maxLength !== undefined && trimmed.length > validation.maxLength) {
        return `${label} cannot exceed ${validation.maxLength} characters`;
      }
      return '';
    }

    case 'number': {
      const num = Number(rawValue);
      if (typeof rawValue === 'boolean' || Number.isNaN(num) || !Number.isFinite(num)) {
        return `${label} must be a valid number`;
      }
      if (validation.min !== undefined && num < validation.min) {
        return `${label} must be at least ${validation.min}`;
      }
      if (validation.max !== undefined && num > validation.max) {
        return `${label} cannot exceed ${validation.max}`;
      }
      return '';
    }

    case 'dropdown':
    case 'radio': {
      if (!options.includes(String(rawValue).trim())) {
        return `${label} must be a valid option`;
      }
      return '';
    }

    case 'checkbox': {
      if (options.length > 0) {
        const arr = Array.isArray(rawValue) ? rawValue : [];
        if (required && arr.length === 0) {
          return `${label} requires at least one selection`;
        }
        return '';
      }
      if (required && rawValue !== true) {
        return `${label} must be checked`;
      }
      return '';
    }

    case 'date': {
      if (Number.isNaN(Date.parse(String(rawValue)))) {
        return `${label} must be a valid date`;
      }
      return '';
    }

    default:
      return '';
  }
};

export const validateDynamicFormAnswers = (fields = [], values = {}) => {
  const errors = {};
  const ordered = [...fields].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  for (const field of ordered) {
    const err = validateDynamicFieldAnswer(field, values[field.key]);
    if (err) {
      errors[field.key] = err;
    }
  }

  return errors;
};

export const sanitizeDynamicFormPayload = (fields = [], values = {}) => {
  const payload = {};
  for (const field of fields) {
    const raw = values[field.key];
    if (field.type === 'number' && raw !== '' && raw !== null && raw !== undefined) {
      payload[field.key] = Number(raw);
    } else if (field.type === 'checkbox' && (field.options || []).length === 0) {
      payload[field.key] = Boolean(raw);
    } else if (raw !== undefined && raw !== null) {
      payload[field.key] = typeof raw === 'string' ? raw.trim() : raw;
    }
  }
  return payload;
};
