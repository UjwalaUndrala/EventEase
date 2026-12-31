
const User = require('../models/User');
const Event = require('../models/Event');
const ApiError = require('../utils/apiError');
const { sendResponse } = require('../utils/apiResponse');

// @desc Get events submitted by the logged-in organizer
// @route GET /api/organizers/events
// @access Private (Organizer)
const getMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id })
      .select('-__v')
      .sort({ createdAt: -1 });

    return sendResponse(
      res,
      200,
      'Organizer events retrieved.',
      { count: events.length, events }
    );
  } catch (error) {
    next(error);
  }
};

// @desc Submit organizer verification application
// @route POST /api/organizers/apply
// @access Private
const applyForOrganizer = async (req, res, next) => {
  try {
    const { organizationName, designation, proofDocumentUrl } = req.body;

    if (!organizationName || !designation) {
      return next(
        new ApiError(
          400,
          'Please provide organization/club name and designation.'
        )
      );
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    if (
      user.role === 'organizer' &&
      user.organizerApplication?.status === 'approved'
    ) {
      return next(
        new ApiError(400, 'You are already an approved organizer.')
      );
    }

    if (user.organizerApplication?.status === 'pending') {
      return next(
        new ApiError(
          400,
          'Your previous application is already pending review by an administrator.'
        )
      );
    }

    user.organizerApplication = {
      status: 'pending',
      organizationName,
      designation,
      proofDocumentUrl: proofDocumentUrl || '',
      appliedAt: new Date(),
      rejectionReason: ''
    };

    await user.save();

    return sendResponse(
      res,
      200,
      'Organizer verification application submitted successfully. An administrator will review your credentials.',
      { organizerApplication: user.organizerApplication }
    );
  } catch (error) {
    next(error);
  }
};

// @desc Get organizer application status
// @route GET /api/organizers/status
// @access Private
const getApplicationStatus = async (req, res, next) => {
  try {
    return sendResponse(
      res,
      200,
      'Application status retrieved.',
      {
        role: req.user.role,
        application: req.user.organizerApplication
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc Get metrics for organizer's events
// @route GET /api/organizers/dashboard/stats
// @access Private (Approved Organizer, Admin)

const getOrganizerStats = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id });

    const totalEvents = events.length;

    const totalSeats = events.reduce(
      (acc, event) => acc + (event.capacity || 0),
      0
    );

    const totalRegistrations = events.reduce(
      (acc, event) => acc + (event.registeredCount || 0),
      0
    );

    const pending = events.filter(
      event => event.status === 'pending'
    ).length;

    const published = events.filter(
      event => event.status === 'published'
    ).length;

    const rejected = events.filter(
      event => event.status === 'rejected'
    ).length;

    return sendResponse(
      res,
      200,
      'Organizer stats retrieved.',
      {
        totalEvents,
        totalSeats,
        totalRegistrations,
        pending,
        published,
        rejected,
        events
      }
    );

  } catch (error) {
    next(error);
  }
};


module.exports = {
  getMyEvents,
  applyForOrganizer,
  getApplicationStatus,
  getOrganizerStats
};
