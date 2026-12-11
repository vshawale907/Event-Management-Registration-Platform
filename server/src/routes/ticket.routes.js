const { Router } = require('express');
const ticketController = require('../controllers/ticket.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const {
  createTicketSchema,
  updateTicketSchema,
} = require('../validators/ticket.validator');

const router = Router({ mergeParams: true });

router.get('/', asyncHandler(ticketController.listTickets));

router.post(
  '/',
  validate({ body: createTicketSchema }),
  asyncHandler(ticketController.createTicket)
);

router.put(
  '/:ticketId',
  validate({ body: updateTicketSchema }),
  asyncHandler(ticketController.updateTicket)
);

router.delete('/:ticketId', asyncHandler(ticketController.deleteTicket));

module.exports = router;
