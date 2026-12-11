const { Router } = require('express');
const publicController = require('../controllers/public.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { registerBodySchema } = require('../validators/registration.validator');

const router = Router();

router.get('/events/:slug', asyncHandler(publicController.getEventBySlug));

router.post(
  '/events/:slug/register',
  validate({ body: registerBodySchema }),
  asyncHandler(publicController.registerForEvent)
);

router.get(
  '/registrations/:registrationId',
  asyncHandler(publicController.getRegistrationConfirmation)
);

router.get(
  '/registrations/:registrationId/ticket',
  asyncHandler(publicController.getRegistrationTicketQr)
);

module.exports = router;
