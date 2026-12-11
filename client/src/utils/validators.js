export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const validateImageFile = (file) => {
  if (!file) {
    return '';
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Invalid image format. Only JPEG, PNG, WebP, and GIF images are allowed.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Uploaded file exceeds the 5MB size limit.';
  }
  return '';
};

export const validateSignupField = (name, value) => {
  const trimmed = String(value ?? '').trim();

  switch (name) {
    case 'name':
      if (!trimmed) return 'Organization name is required';
      if (trimmed.length < 2) return 'Organization name must be at least 2 characters';
      if (trimmed.length > 150) return 'Organization name cannot exceed 150 characters';
      return '';
    case 'email':
      if (!trimmed) return 'Email is required';
      if (!EMAIL_REGEX.test(trimmed)) return 'Invalid email address';
      return '';
    case 'phone':
      if (trimmed && !PHONE_REGEX.test(trimmed)) return 'Invalid phone number format';
      return '';
    case 'password':
      if (!value) return 'Password is required';
      if (value.length < 8) return 'Password must be at least 8 characters';
      if (value.length > 128) return 'Password cannot exceed 128 characters';
      return '';
    case 'description':
      if (trimmed.length > 2000) return 'Description cannot exceed 2000 characters';
      return '';
    default:
      return '';
  }
};

export const validateSignupForm = (values, logoFile = null) => {
  const errors = {};
  const fields = ['name', 'email', 'phone', 'password', 'description'];

  for (const field of fields) {
    const err = validateSignupField(field, values[field]);
    if (err) {
      errors[field] = err;
    }
  }

  const logoError = validateImageFile(logoFile);
  if (logoError) {
    errors.logo = logoError;
  }

  return errors;
};

export const validateLoginForm = (values) => {
  const errors = {};
  const email = String(values.email ?? '').trim();

  if (!email) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Invalid email address';
  }

  if (!values.password) {
    errors.password = 'Password is required';
  }

  return errors;
};

export const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (timeStr) => {
  const [h, m] = String(timeStr).split(':').map(Number);
  return h * 60 + m;
};

const combineUtcDateAndTime = (dateStr, timeStr) => {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime()) || !TIME_24H_REGEX.test(timeStr || '')) {
    return null;
  }
  const [h, m] = String(timeStr).split(':').map(Number);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m, 0, 0));
};

export const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateEventDetails = (values) => {
  const errors = {};
  const name = String(values.name ?? '').trim();
  const category = String(values.category ?? '').trim();
  const description = String(values.description ?? '').trim();
  const venue = String(values.venue ?? '').trim();

  if (!name) errors.name = 'Event name is required';
  else if (name.length < 2) errors.name = 'Event name must be at least 2 characters';
  else if (name.length > 200) errors.name = 'Event name cannot exceed 200 characters';

  if (!category) errors.category = 'Category is required';
  else if (category.length < 2) errors.category = 'Category must be at least 2 characters';
  else if (category.length > 100) errors.category = 'Category cannot exceed 100 characters';

  if (description.length > 10000) {
    errors.description = 'Description cannot exceed 10000 characters';
  }

  if (!values.date) {
    errors.date = 'Event date is required';
  } else if (Number.isNaN(new Date(values.date).getTime())) {
    errors.date = 'Invalid event date';
  }

  if (!TIME_24H_REGEX.test(values.startTime || '')) {
    errors.startTime = 'Start time must be in HH:MM format';
  }
  if (!TIME_24H_REGEX.test(values.endTime || '')) {
    errors.endTime = 'End time must be in HH:MM format';
  } else if (
    TIME_24H_REGEX.test(values.startTime || '') &&
    toMinutes(values.endTime) <= toMinutes(values.startTime)
  ) {
    errors.endTime = 'End time must be after start time';
  }

  if (!venue) errors.venue = 'Venue is required';
  else if (venue.length < 2) errors.venue = 'Venue must be at least 2 characters';
  else if (venue.length > 300) errors.venue = 'Venue cannot exceed 300 characters';

  if (values.maxRegistrations !== '' && values.maxRegistrations !== null && values.maxRegistrations !== undefined) {
    const cap = Number(values.maxRegistrations);
    if (!Number.isInteger(cap) || cap < 1) {
      errors.maxRegistrations = 'Max registrations must be a whole number >= 1';
    }
  }

  const regStart = values.registrationStart ? new Date(values.registrationStart) : null;
  const regEnd = values.registrationEnd ? new Date(values.registrationEnd) : null;

  if (values.registrationStart && Number.isNaN(regStart.getTime())) {
    errors.registrationStart = 'Invalid registration start date';
  }
  if (values.registrationEnd && Number.isNaN(regEnd.getTime())) {
    errors.registrationEnd = 'Invalid registration end date';
  }
  if (regStart && regEnd && !Number.isNaN(regStart.getTime()) && !Number.isNaN(regEnd.getTime())) {
    if (regEnd.getTime() <= regStart.getTime()) {
      errors.registrationEnd = 'Registration end must be after registration start';
    }
  }

  const eventEnd = combineUtcDateAndTime(values.date, values.endTime);
  if (eventEnd) {
    if (regStart && !Number.isNaN(regStart.getTime()) && regStart.getTime() > eventEnd.getTime()) {
      errors.registrationStart = 'Registration start cannot be after the event ends';
    }
    if (regEnd && !Number.isNaN(regEnd.getTime()) && regEnd.getTime() > eventEnd.getTime()) {
      errors.registrationEnd = 'Registration end cannot be after the event ends';
    }
  }

  return errors;
};

export const validateEventMedia = (values, media = {}) => {
  const errors = {};
  const videoUrl = String(values.videoUrl ?? '').trim();

  if (videoUrl && !isValidHttpUrl(videoUrl)) {
    errors.videoUrl = 'Invalid URL format (include http:// or https://)';
  }

  const bannerErr = validateImageFile(media.bannerFile);
  if (bannerErr) errors.banner = bannerErr;

  const logoErr = validateImageFile(media.logoFile);
  if (logoErr) errors.logo = logoErr;

  const gallery = media.galleryFiles || [];
  if (gallery.length > 10) {
    errors.images = 'Maximum 10 gallery images are allowed';
  } else {
    for (const file of gallery) {
      const err = validateImageFile(file);
      if (err) {
        errors.images = err;
        break;
      }
    }
  }

  return errors;
};

export const validateEventOrganizer = (values) => {
  const errors = {};
  const orgEmail = String(values.organizer?.email ?? '').trim();
  const orgPhone = String(values.organizer?.phone ?? '').trim();
  const contactEmail = String(values.contact?.email ?? '').trim();
  const contactPhone = String(values.contact?.phone ?? '').trim();

  if (orgEmail && !EMAIL_REGEX.test(orgEmail)) {
    errors['organizer.email'] = 'Invalid email address';
  }
  if (orgPhone && !PHONE_REGEX.test(orgPhone)) {
    errors['organizer.phone'] = 'Invalid phone number format';
  }
  if (contactEmail && !EMAIL_REGEX.test(contactEmail)) {
    errors['contact.email'] = 'Invalid email address';
  }
  if (contactPhone && !PHONE_REGEX.test(contactPhone)) {
    errors['contact.phone'] = 'Invalid phone number format';
  }

  return errors;
};

export const FIELD_KEY_REGEX = /^[a-z][a-z0-9_]*$/;
const TEXT_RULE_TYPES = new Set(['text', 'textarea', 'email', 'phone']);
const CHOICE_REQUIRED_TYPES = new Set(['dropdown', 'radio']);

export const validateFormBuilderFields = (fields = []) => {
  const errors = {};
  if (fields.length === 0) {
    errors._form = 'Form must contain at least one field';
    return errors;
  }

  const seenKeys = new Set();

  fields.forEach((field, idx) => {
    const key = String(field.key || '').trim();
    const label = String(field.label || '').trim();
    const options = (field.options || []).map((o) => String(o).trim());

    if (!label) {
      errors[`fields.${idx}.label`] = 'Field label is required';
    } else if (label.length > 100) {
      errors[`fields.${idx}.label`] = 'Field label cannot exceed 100 characters';
    }

    if (!key) {
      errors[`fields.${idx}.key`] = 'Field key is required';
    } else if (!FIELD_KEY_REGEX.test(key)) {
      errors[`fields.${idx}.key`] =
        'Must start with a lowercase letter and use only a-z, 0-9, _';
    } else if (seenKeys.has(key)) {
      errors[`fields.${idx}.key`] = `Duplicate field key "${key}"`;
    } else {
      seenKeys.add(key);
    }

    if (CHOICE_REQUIRED_TYPES.has(field.type) && options.filter(Boolean).length === 0) {
      errors[`fields.${idx}.options`] = `At least one option is required for ${field.type} fields`;
    } else if (options.some((o) => !o)) {
      errors[`fields.${idx}.options`] = 'Option values cannot be empty';
    } else if (options.length > 1) {
      const seenOpts = new Set();
      for (const opt of options) {
        const lower = opt.toLowerCase();
        if (seenOpts.has(lower)) {
          errors[`fields.${idx}.options`] = `Duplicate option "${opt}"`;
          break;
        }
        seenOpts.add(lower);
      }
    }

    const v = field.validation || {};
    if (TEXT_RULE_TYPES.has(field.type)) {
      if (v.minLength !== undefined && v.minLength !== '' && Number(v.minLength) < 0) {
        errors[`fields.${idx}.validation.minLength`] = 'minLength must be >= 0';
      }
      if (v.maxLength !== undefined && v.maxLength !== '' && Number(v.maxLength) < 1) {
        errors[`fields.${idx}.validation.maxLength`] = 'maxLength must be >= 1';
      }
      if (
        v.minLength !== undefined &&
        v.minLength !== '' &&
        v.maxLength !== undefined &&
        v.maxLength !== '' &&
        Number(v.maxLength) < Number(v.minLength)
      ) {
        errors[`fields.${idx}.validation.maxLength`] =
          'maxLength must be >= minLength';
      }
    }

    if (field.type === 'number') {
      if (
        v.min !== undefined &&
        v.min !== '' &&
        v.max !== undefined &&
        v.max !== '' &&
        Number(v.max) < Number(v.min)
      ) {
        errors[`fields.${idx}.validation.max`] = 'max must be >= min';
      }
    }
  });

  return errors;
};
