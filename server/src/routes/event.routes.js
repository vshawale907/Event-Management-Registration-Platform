const { Router } = require('express');
const eventController = require('../controllers/event.controller');
const manageController = require('../controllers/manage.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireEventOwnership } = require('../middleware/ownership');
const { uploadFields } = require('../middleware/upload');
const ticketRoutes = require('./ticket.routes');
const formRoutes = require('./form.routes');
const landingRoutes = require('./landing.routes');
const {
  createEventSchema,
  updateEventSchema,
  listEventsQuerySchema,
  eventStatusActionSchema,
} = require('../validators/event.validator');
const {
  listParticipantsQuerySchema,
  exportParticipantsQuerySchema,
  timelineQuerySchema,
} = require('../validators/manage.validator');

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

router.post(
  '/:id/media',
  requireEventOwnership,
  uploadFields([
    { name: 'banner', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
    { name: 'images', maxCount: 10 },
  ]),
  asyncHandler(eventController.uploadMedia)
);

router.patch(
  '/:id/status',
  requireEventOwnership,
  validate({ body: eventStatusActionSchema }),
  asyncHandler(eventController.updateEventStatus)
);

router.delete(
  '/:id',
  requireEventOwnership,
  asyncHandler(eventController.deleteEvent)
);

router.use('/:id/tickets', requireEventOwnership, ticketRoutes);
router.use('/:id/form', requireEventOwnership, formRoutes);
router.use('/:id/landing', requireEventOwnership, landingRoutes);

router.get(
  '/:id/stats',
  requireEventOwnership,
  asyncHandler(manageController.getEventStats)
);

router.get(
  '/:id/stats/timeline',
  requireEventOwnership,
  validate({ query: timelineQuerySchema }),
  asyncHandler(manageController.getRegistrationTimeline)
);

router.get(
  '/:id/participants',
  requireEventOwnership,
  validate({ query: listParticipantsQuerySchema }),
  asyncHandler(manageController.listParticipants)
);

router.get(
  '/:id/participants/export',
  requireEventOwnership,
  validate({ query: exportParticipantsQuerySchema }),
  asyncHandler(manageController.exportParticipants)
);

router.get(
  '/:id/participants/:regId',
  requireEventOwnership,
  asyncHandler(manageController.getParticipantDetail)
);

module.exports = router;
