const publicService = require('../services/public.service');
const registrationService = require('../services/registration.service');
const { sendSuccess } = require('../utils/apiResponse');

const getEventBySlug = async (req, res) => {
  const data = await publicService.getPublicEventBySlug(req.params.slug);
  return sendSuccess(res, data);
};

const registerForEvent = async (req, res) => {
  const result = await registrationService.registerForEvent(req.params.slug, req.body);
  return sendSuccess(
    res,
    { registration: registrationService.serializeConfirmation(result) },
    201
  );
};

const getRegistrationConfirmation = async (req, res) => {
  const registration = await registrationService.getRegistrationConfirmation(
    req.params.registrationId
  );
  return sendSuccess(res, { registration });
};

const getRegistrationTicketQr = async (req, res) => {
  const { buffer, registrationId } =
    await registrationService.generateRegistrationQrTicket(
      req.params.registrationId
    );

  res.setHeader('Content-Type', 'image/png');
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${registrationId}-ticket.png"`
  );
  return res.status(200).send(buffer);
};

module.exports = {
  getEventBySlug,
  registerForEvent,
  getRegistrationConfirmation,
  getRegistrationTicketQr,
};
