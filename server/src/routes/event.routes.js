const { Router } = require('express');
const eventController = require('../controllers/event.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { createEventSchema } = require('../validators/event.validator');

const router = Router();

router.post(
  '/',
  validate({ body: createEventSchema }),
  asyncHandler(eventController.createEvent)
);

module.exports = router;
