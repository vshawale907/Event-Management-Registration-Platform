const { Router } = require('express');
const landingController = require('../controllers/landing.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { updateLandingSchema } = require('../validators/landing.validator');

const router = Router({ mergeParams: true });

router.get('/', asyncHandler(landingController.getLanding));

router.put(
  '/',
  validate({ body: updateLandingSchema }),
  asyncHandler(landingController.updateLanding)
);

module.exports = router;
