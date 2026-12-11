const { Router } = require('express');
const eventController = require('../controllers/event.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireEventOwnership } = require('../middleware/ownership');
const {
  createEventSchema,
  updateEventSchema,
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

router.get('/:id', requireEventOwnership, eventController.getEvent);

router.put(
  '/:id',
  requireEventOwnership,
  validate({ body: updateEventSchema }),
  asyncHandler(eventController.updateEvent)
);

module.exports = router;
