const landingService = require('../services/landing.service');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');
const { toPublicUploadPath } = require('../middleware/upload');

const getLanding = async (req, res) => {
  const landing = await landingService.getLandingByEvent(req.event);
  return sendSuccess(res, { landing });
};

const updateLanding = async (req, res) => {
  const landing = await landingService.updateLandingByEvent(req.event, req.body);
  return sendSuccess(res, { landing });
};

const uploadAsset = (req, res) => {
  const uploaded = req.files?.file?.[0] || req.files?.image?.[0];
  if (!uploaded) {
    throw new AppError(400, 'Please upload an image file');
  }

  return sendSuccess(
    res,
    {
      url: toPublicUploadPath(uploaded),
      filename: uploaded.filename,
    },
    201
  );
};

module.exports = {
  getLanding,
  updateLanding,
  uploadAsset,
};
