const LandingPage = require('../models/LandingPage');

const buildDefaultLandingData = (event) => ({
  event: event._id,
  hero: {
    heading: event.name || '',
    subheading: (event.description || '').slice(0, 500),
    bannerImage: event.banner || '',
  },
});

const getLandingByEvent = async (event) => {
  const existing = await LandingPage.findOne({ event: event._id });
  if (existing) {
    return existing;
  }

  const landing = await LandingPage.findOneAndUpdate(
    { event: event._id },
    { $setOnInsert: buildDefaultLandingData(event) },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return landing;
};

const updateLandingByEvent = async (event, payload) => {
  const landing = await getLandingByEvent(event);

  if (payload.template !== undefined) {
    landing.template = payload.template;
  }

  if (payload.theme) {
    landing.theme = {
      ...(landing.theme ? landing.theme.toObject() : {}),
      ...payload.theme,
    };
  }

  if (payload.hero) {
    landing.hero = {
      ...(landing.hero ? landing.hero.toObject() : {}),
      ...payload.hero,
    };
  }

  if (payload.highlights !== undefined) {
    landing.highlights = payload.highlights;
  }

  if (payload.sections !== undefined) {
    landing.sections = [...payload.sections].sort((a, b) => a.order - b.order);
  }

  await landing.save();
  return landing;
};

module.exports = {
  getLandingByEvent,
  updateLandingByEvent,
};
