const { Router } = require('express');
const eventController = require('../controllers/event.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const {
  createEventSchema,
  listEventsQuerySchema,
} = require('../validators/event.validator');

const router = Router();

router.post(
  '/',
  validate({ body: createEventSchema }),
  asyncHandler(eventController.createEvent)
);

router.get(
  '/',
  validate({ query: listEventsQuerySchema }),
  asyncHandler(eventController.listEvents)
);

module.exports = router;
