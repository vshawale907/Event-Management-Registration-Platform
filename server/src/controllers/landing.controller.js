const landingService = require('../services/landing.service');
const { sendSuccess } = require('../utils/apiResponse');

const getLanding = async (req, res) => {
  const landing = await landingService.getLandingByEvent(req.event);
  return sendSuccess(res, { landing });
};

const updateLanding = async (req, res) => {
  const landing = await landingService.updateLandingByEvent(req.event, req.body);
  return sendSuccess(res, { landing });
};

module.exports = {
  getLanding,
  updateLanding,
};
