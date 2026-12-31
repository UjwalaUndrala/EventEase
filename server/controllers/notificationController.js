
const Notification = require('../models/Notification');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { sendResponse } = require('../utils/apiResponse');

// GET /api/notifications
const getNotifications = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .populate('event', 'title startDate venue')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Notification.countDocuments({ recipient: req.user._id }),

      Notification.countDocuments({
        recipient: req.user._id,
        isRead: false
      })
    ]);

    return sendResponse(res, 200, 'Notifications retrieved successfully.', {
      notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      unreadCount
    });
  } catch (error) {
    next(error);
  }
};



// PATCH /api/notifications/:id/read
const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!notification) {
      return next(new ApiError(404, 'Notification not found.'));
    }

    notification.isRead = true;
    await notification.save();

    return sendResponse(res, 200, 'Notification marked as read.', {
      notification
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/read-all
const markAllNotificationsRead = async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false
      },
      { $set: { isRead: true } }
    );

    return sendResponse(res, 200, 'All notifications marked as read.', {
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    next(error);
  }
};

const getNotificationPreferences = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    const preferences = user.notificationPreferences || {
      email: true,
      inApp: true
    };

    return sendResponse(
      res,
      200,
      'Notification preferences retrieved.',
      { notificationPreferences: preferences }
    );
  } catch (error) {
    next(error);
  }
};

// GET /api/notifications/unread-count
const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    return sendResponse(res, 200, 'Unread count retrieved.', { count });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/preferences
const updateNotificationPreferences = async (req, res, next) => {
  try {
    const { email, inApp } = req.body;

    if (
      (email !== undefined && typeof email !== 'boolean') ||
      (inApp !== undefined && typeof inApp !== 'boolean')
    ) {
      return next(new ApiError(400, 'Preferences must be true or false.'));
    }

    if (email === undefined && inApp === undefined) {
      return next(new ApiError(400, 'Provide at least one preference to update.'));
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    if (email !== undefined) {
      user.notificationPreferences.email = email;
    }

    if (inApp !== undefined) {
      user.notificationPreferences.inApp = inApp;
    }

    if (!user.notificationPreferences) {
    user.notificationPreferences = {
        email: true,
        inApp: true
    };
    }

    await user.save();

    return sendResponse(res, 200, 'Notification preferences updated.', {
      notificationPreferences: user.notificationPreferences
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  getNotificationPreferences,
  updateNotificationPreferences
};