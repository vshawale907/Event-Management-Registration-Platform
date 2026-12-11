const publicService = require('../services/public.service');
const { sendSuccess } = require('../utils/apiResponse');

const getEventBySlug = async (req, res) => {
  const data = await publicService.getPublicEventBySlug(req.params.slug);
  return sendSuccess(res, data);
};

module.exports = {
  getEventBySlug,
};
