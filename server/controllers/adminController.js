const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ApiError = require('../utils/apiError');
const { sendResponse } = require('../utils/apiResponse');
const { notifyStudentsAboutNewEvent } = require('../utils/notificationService');

// @desc    List all pending event submissions
// @route   GET /api/admin/events/pending
// @access  Private (Admin)
const getPendingEvents = async (req, res, next) => {
  try {
    const pendingEvents = await Event.find({ status: 'pending' })
      .populate('organizer', 'name email college')
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Pending events retrieved.', { count: pendingEvents.length, events: pendingEvents });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve an event submission
// @route   PUT /api/admin/events/:id/approve
// @access  Private (Admin)

const approveEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new ApiError(404, 'Event not found'));
    }

    if (event.status !== 'pending') {
      return next(
        new ApiError(400, `Event status is ${event.status}, cannot approve`)
      );
    }

    event.status = 'published';
    event.approvedBy = req.user._id;
    event.approvedAt = new Date();

    await event.save();

    // Notify students only after successful publication.
    notifyStudentsAboutNewEvent(event).catch((error) => {
      console.error('[Admin] Event notification failed:', error.message);
    });

    return sendResponse(res, 200, 'Event approved and published.', { event });

  } catch (error) {
    next(error);
  }
};


// @desc    Reject an event submission
// @route   PUT /api/admin/events/:id/reject
// @access  Private (Admin)
const rejectEvent = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return next(new ApiError(404, 'Event not found'));
    if (event.status !== 'pending') return next(new ApiError(400, `Event status is ${event.status}, cannot reject`));
    event.status = 'rejected';
    event.approvedBy = req.user._id; // reviewer
    event.approvedAt = new Date();
    event.rejectionReason = reason || 'No reason provided';
    await event.save();
    return sendResponse(res, 200, 'Event rejected.', { event });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve organizer application
// @route   PUT /api/admin/organizers/:id/approve
// @access  Private (Admin)
const approveOrganizer = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    if (user.organizerApplication.status !== 'pending') {
      return next(
        new ApiError(400, `Cannot approve application with status: ${user.organizerApplication.status}`)
      );
    }

    user.role = 'organizer';
    user.organizerApplication.status = 'approved';
    user.organizerApplication.reviewedAt = new Date();
    user.organizerApplication.reviewedBy = req.user._id;
    user.organizerApplication.rejectionReason = '';

    await user.save();

    return sendResponse(res, 200, `User ${user.name} approved as Verified Organizer.`, {
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject organizer application
// @route   PUT /api/admin/organizers/:id/reject
// @access  Private (Admin)
const rejectOrganizer = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    user.organizerApplication.status = 'rejected';
    user.organizerApplication.reviewedAt = new Date();
    user.organizerApplication.reviewedBy = req.user._id;
    user.organizerApplication.rejectionReason = reason || 'Documentation provided was insufficient.';

    await user.save();

    return sendResponse(res, 200, `Application for ${user.name} rejected.`, {
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system-wide platform metrics
// @route   GET /api/admin/metrics
// @access  Private (Admin)
const getPlatformMetrics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalOrganizers = await User.countDocuments({ role: 'organizer' });
    const pendingOrganizers = await User.countDocuments({ 'organizerApplication.status': 'pending' });

    const totalEvents = await Event.countDocuments();
    const activeEvents = await Event.countDocuments({
      status: 'published',
      registrationDeadline: { $gt: new Date() }
    });

    const totalRegistrations = await Registration.countDocuments({ status: 'confirmed' });

    return sendResponse(res, 200, 'Platform analytics retrieved.', {
      users: {
        total: totalUsers,
        students: totalStudents,
        organizers: totalOrganizers,
        pendingApprovals: pendingOrganizers
      },
      events: {
        total: totalEvents,
        active: activeEvents
      },
      registrations: {
        total: totalRegistrations
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all users (with optional role filter)
// @route   GET /api/admin/users
// @access  Private (Admin)
const listUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Users retrieved.', {
      count: users.length,
      users
    });
  } catch (error) {
    next(error);
  }
};


// @desc Get all pending organizer applications
// @route GET /api/admin/organizers/pending
// @access Private (Admin)
const getPendingOrganizers = async (req, res, next) => {
  try {
    const organizers = await User.find({
      'organizerApplication.status': 'pending'
    })
      .select('-password')
      .sort({ 'organizerApplication.appliedAt': -1 });

    return sendResponse(
      res,
      200,
      'Pending organizer applications retrieved.',
      {
        count: organizers.length,
        organizers
      }
    );
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getPendingOrganizers,
  approveOrganizer,
  rejectOrganizer,
  getPlatformMetrics,
  listUsers,
  // New event workflow
  getPendingEvents,
  approveEvent,
  rejectEvent
};

