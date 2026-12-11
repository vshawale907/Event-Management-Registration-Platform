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
