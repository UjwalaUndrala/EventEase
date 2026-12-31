
const express = require('express');
const router = express.Router();

const {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  getNotificationPreferences,
  updateNotificationPreferences
} = require('../controllers/notificationController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.get('/preferences', getNotificationPreferences);

router.patch('/read-all', markAllNotificationsRead);
router.patch('/preferences', updateNotificationPreferences);
router.patch('/:id/read', markNotificationRead);

module.exports = router;
