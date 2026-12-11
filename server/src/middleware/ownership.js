const mongoose = require('mongoose');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Load an event only if it belongs to req.org; return 404 otherwise
 * so existence of another organization's event is never disclosed.
 */
const requireEventOwnershipByParam = (paramName = 'id') =>
  asyncHandler(async (req, res, next) => {
    if (!req.org) {
      return next(new AppError(401, 'Authentication required'));
    }

    const eventId = req.params[paramName];
    if (!mongoose.isValidObjectId(eventId)) {
      return next(new AppError(400, 'Invalid event ID'));
    }

    const event = await Event.findOne({ _id: eventId, org: req.org._id });
    if (!event) {
      return next(new AppError(404, 'Event not found'));
    }

    req.event = event;
    return next();
  });

const requireEventOwnership = requireEventOwnershipByParam('id');

module.exports = {
  requireEventOwnership,
  requireEventOwnershipByParam,
};
