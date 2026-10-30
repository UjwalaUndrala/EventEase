const Event = require('../models/Event');
const ApiError = require('../utils/apiError');

/**
 * Ensures the requesting user is either the organizer of the event or an Admin
 */
const checkEventOwnership = async (req, res, next) => {
  try {
    const eventId = req.params.id || req.params.eventId;
    const event = await Event.findById(eventId);

    if (!event) {
      return next(new ApiError(404, 'Event not found.'));
    }

    if (
      req.user.role === 'admin' ||
      event.organizer.toString() === req.user._id.toString()
    ) {
      req.event = event;
      return next();
    }

    return next(
      new ApiError(403, 'Permission denied: You can only modify or delete events that you organized.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = { checkEventOwnership };
