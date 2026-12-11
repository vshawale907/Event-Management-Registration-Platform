const crypto = require('crypto');
const Event = require('../models/Event');

const slugify = (text) => {
  const cleaned = String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');

  return cleaned || 'event';
};

const isSlugTaken = async (slug, excludeEventId = null) => {
  const filter = { slug };
  if (excludeEventId) {
    filter._id = { $ne: excludeEventId };
  }
  const existing = await Event.exists(filter);
  return Boolean(existing);
};

const generateUniqueEventSlug = async (name, excludeEventId = null) => {
  const baseSlug = slugify(name);

  if (!(await isSlugTaken(baseSlug, excludeEventId))) {
    return baseSlug;
  }

  for (let suffix = 2; suffix <= 20; suffix += 1) {
    const candidate = `${baseSlug}-${suffix}`;
    if (!(await isSlugTaken(candidate, excludeEventId))) {
      return candidate;
    }
  }

  return `${baseSlug}-${crypto.randomBytes(3).toString('hex')}`;
};

module.exports = {
  slugify,
  generateUniqueEventSlug,
};
