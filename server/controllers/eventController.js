const Event = require('../models/Event');
const ApiError = require('../utils/apiError');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Approved Organizer, Admin)
const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      shortDescription,
      description,
      category,
      college,
      venue,
      bannerUrl,
      startDate,
      endDate,
      registrationDeadline,
      capacity,
      registrationFee,
      tags,
      prizes,
      rules,
      contactEmail,
      contactPhone
    } = req.body;

    if (
      !title ||
      !shortDescription ||
      !description ||
      !category ||
      !(college || req.user.college) ||
      !venue?.location ||
      !startDate ||
      !endDate ||
      !registrationDeadline ||
      !capacity ||
      !(contactEmail || req.user.email)
    ) {
      return next(
        new ApiError(
          400,
          'Please provide all mandatory event fields. Check your college and contact email in your profile.'
        )
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const deadline = new Date(registrationDeadline);

    if (end <= start) {
      return next(new ApiError(400, 'Event end date must be after the start date.'));
    }

    if (deadline > start) {
      return next(new ApiError(400, 'Registration deadline cannot be after the event start date.'));
    }

    const event = await Event.create({
      title,
      shortDescription,
      description,
      category,
      organizer: req.user._id,
      college: college || req.user.college,
      venue: {
        mode: venue?.mode || 'offline',
        location: venue?.location,
        address: venue?.address || ''
      },
      bannerUrl: bannerUrl || '',
      startDate: start,
      endDate: end,
      registrationDeadline: deadline,
      capacity: Number(capacity),
      registrationFee: Number(registrationFee) || 0,
      tags: tags || [],
      prizes: prizes || [],
      rules: rules || [],
      contactEmail: contactEmail || req.user.email,
      contactPhone: contactPhone || req.user.phone || '',
      status: 'pending'
    });

    return sendResponse(res, 201, 'Event published successfully.', { event });
  } catch (error) {
    next(error);
  }
};

// @desc    Get filtered list of events (Search, Categories, Colleges, Pagination)
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res, next) => {
  try {
    const { search, category, college, mode, status, page = 1, limit = 12 } = req.query;

    const query = {};

    // By default, public queries only see published events
    query.status = status || 'published';

    if (category) {
      query.category = category;
    }

    if (college) {
      query.college = new RegExp(college, 'i');
    }

    if (mode) {
      query['venue.mode'] = mode;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizer', 'name email college avatar')
        .sort({ startDate: 1 })
        .skip(skip)
        .limit(limitNum),
      Event.countDocuments(query)
    ]);

    return sendResponse(res, 200, 'Events retrieved successfully.', {
      events,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'organizer',
      'name email college avatar phone organizerApplication.organizationName'
    );

    if (!event) {
      return next(new ApiError(404, 'Event not found.'));
    }

    const isRegistrationOpen =
      event.status === 'published' &&
      new Date() < new Date(event.registrationDeadline) &&
      event.registeredCount < event.capacity;

    return sendResponse(res, 200, 'Event details retrieved.', {
      event,
      isRegistrationOpen,
      remainingSeats: Math.max(0, event.capacity - event.registeredCount)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event details
// @route   PUT /api/events/:id
// @access  Private (Event Organizer, Admin)
const updateEvent = async (req, res, next) => {
  try {
    const event = req.event; // Attached by checkEventOwnership middleware

    const allowedUpdates = [
      'title',
      'shortDescription',
      'description',
      'category',
      'venue',
      'bannerUrl',
      'startDate',
      'endDate',
      'registrationDeadline',
      'capacity',
      'registrationFee',
      'tags',
      'prizes',
      'rules',
      'contactEmail',
      'contactPhone',
      'status'
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    await event.save();

    return sendResponse(res, 200, 'Event updated successfully.', { event });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete or Cancel event
// @route   DELETE /api/events/:id
// @access  Private (Event Organizer, Admin)
const deleteEvent = async (req, res, next) => {
  try {
    const event = req.event; // Attached by checkEventOwnership middleware

    // Soft cancel if participants exist, otherwise remove
    if (event.registeredCount > 0) {
      event.status = 'cancelled';
      await event.save();
      return sendResponse(res, 200, 'Event marked as cancelled due to existing registrations.', { event });
    }

    await Event.findByIdAndDelete(event._id);
    return sendResponse(res, 200, 'Event removed successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent
};
