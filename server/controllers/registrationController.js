const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ApiError = require('../utils/apiError');
const { sendResponse } = require('../utils/apiResponse');
const generateTicketCode = require('../utils/generateTicketCode');

// @desc    Register a student for an event (Atomic Capacity & Deadline Validation)
// @route   POST /api/registrations
// @access  Private (Student)
const registerForEvent = async (req, res, next) => {
  const { eventId } = req.body;

  if (!eventId) {
    return next(new ApiError(400, 'Please specify an event ID to register.'));
  }

  // Pre-check for duplicate registration to fail fast before atomic increment
  const alreadyRegistered = await Registration.findOne({
    event: eventId,
    student: req.user._id,
    status: { $ne: 'cancelled' }
  });

  if (alreadyRegistered) {
    return next(new ApiError(400, 'You are already registered for this event. Check your My Registrations page.'));
  }

  // 1. ATOMIC SEAT RESERVATION
  // Reserves seat ONLY IF capacity is not exceeded and deadline is strictly in the future
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',
      registrationDeadline: { $gt: new Date() },
      $expr: { $lt: ['$registeredCount', '$capacity'] }
    },
    { $inc: { registeredCount: 1 } },
    { new: true }
  );

  if (!updatedEvent) {
    // Determine precise reason for user feedback
    const event = await Event.findById(eventId);
    if (!event) {
      return next(new ApiError(404, 'Event not found.'));
    }
    if (event.status !== 'published') {
      return next(new ApiError(400, 'This event is not open for registration.'));
    }
    if (new Date() >= new Date(event.registrationDeadline)) {
      return next(new ApiError(400, 'Registration deadline for this event has passed.'));
    }
    if (event.registeredCount >= event.capacity) {
      return next(new ApiError(400, 'This event has reached full capacity. No seats available.'));
    }
    return next(new ApiError(400, 'Unable to register for this event.'));
  }

  // 2. CREATE REGISTRATION RECORD
  try {
    const ticketCode = generateTicketCode(updatedEvent.category);

    const registration = await Registration.create({
      event: eventId,
      student: req.user._id,
      ticketCode,
      status: 'confirmed',
      studentSnapshot: {
        name: req.user.name,
        email: req.user.email,
        college: req.user.college,
        department: req.user.department || '',
        phone: req.user.phone || ''
      }
    });

    const populatedRegistration = await Registration.findById(registration._id).populate({
      path: 'event',
      select: 'title category college venue startDate endDate bannerUrl'
    });

    return sendResponse(res, 201, 'Registration confirmed! Your e-ticket has been generated.', {
      registration: populatedRegistration,
      remainingSeats: updatedEvent.capacity - updatedEvent.registeredCount
    });
  } catch (err) {
    // ROLLBACK: If registration insertion fails (e.g. race condition duplicate key error), decrement count
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });

    if (err.code === 11000) {
      return next(new ApiError(400, 'You are already registered for this event.'));
    }
    next(err);
  }
};

// @desc    Cancel a registration and release seat capacity atomically
// @route   PUT /api/registrations/:id/cancel
// @access  Private (Student Owner)
const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return next(new ApiError(404, 'Registration record not found.'));
    }

    if (registration.student.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError(403, 'Permission denied. You can only cancel your own registrations.'));
    }

    if (registration.status === 'cancelled') {
      return next(new ApiError(400, 'This registration has already been cancelled.'));
    }

    registration.status = 'cancelled';
    await registration.save();

    // Atomically release capacity back to event
    await Event.findByIdAndUpdate(registration.event, {
      $inc: { registeredCount: -1 }
    });

    return sendResponse(res, 200, 'Registration cancelled successfully. Seat capacity updated.', {
      registration
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations for logged in student
// @route   GET /api/registrations/my
// @access  Private (Student)
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ student: req.user._id })
      .populate({
        path: 'event',
        populate: {
          path: 'organizer',
          select: 'name email college'
        }
      })
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Registrations retrieved successfully.', {
      count: registrations.length,
      registrations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get participants list for an event
// @route   GET /api/registrations/event/:eventId
// @access  Private (Organizer, Admin)
const getEventParticipants = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);

    if (!event) {
      return next(new ApiError(404, 'Event not found.'));
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'Permission denied: You can only view participants for your own events.'));
    }

    const participants = await Registration.find({ event: eventId })
      .populate('student', 'name email college department phone avatar')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Participant list retrieved.', {
      eventTitle: event.title,
      capacity: event.capacity,
      registeredCount: event.registeredCount,
      participants
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check-in participant at venue by ticket code
// @route   PUT /api/registrations/:ticketCode/checkin
// @access  Private (Organizer, Admin)
const checkInParticipant = async (req, res, next) => {
  try {
    const { ticketCode } = req.params;
    const registration = await Registration.findOne({ ticketCode: ticketCode.toUpperCase() }).populate('event');

    if (!registration) {
      return next(new ApiError(404, 'Invalid ticket code. Registration not found.'));
    }

    if (
      req.user.role !== 'admin' &&
      registration.event.organizer.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'Permission denied: This ticket belongs to an event organized by another user.'));
    }

    if (registration.status === 'cancelled') {
      return next(new ApiError(400, 'Cannot check-in. This registration was cancelled.'));
    }

    if (registration.status === 'attended') {
      return next(new ApiError(400, 'Participant is already checked in.'));
    }

    registration.status = 'attended';
    await registration.save();

    return sendResponse(res, 200, `Participant ${registration.studentSnapshot.name} checked in successfully.`, {
      registration
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventParticipants,
  checkInParticipant
};
