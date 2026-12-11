const ticketService = require('../services/ticket.service');
const { sendSuccess } = require('../utils/apiResponse');

const listTickets = async (req, res) => {
  const tickets = await ticketService.listTickets(req.event);
  return sendSuccess(res, { tickets });
};

const createTicket = async (req, res) => {
  const ticket = await ticketService.createTicket(req.event, req.body);
  return sendSuccess(res, { ticket }, 201);
};

const updateTicket = async (req, res) => {
  const ticket = await ticketService.updateTicket(
    req.event,
    req.params.ticketId,
    req.body
  );
  return sendSuccess(res, { ticket });
};

const deleteTicket = async (req, res) => {
  await ticketService.deleteTicket(req.event, req.params.ticketId);
  return sendSuccess(res, { message: 'Ticket category deleted successfully' });
};

module.exports = {
  listTickets,
  createTicket,
  updateTicket,
  deleteTicket,
};
