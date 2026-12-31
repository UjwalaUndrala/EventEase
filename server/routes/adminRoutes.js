
const express = require('express');
const router = express.Router();

const {
  getPendingOrganizers,
  approveOrganizer,
  rejectOrganizer,
  getPlatformMetrics,
  listUsers,
  getPendingEvents,
  approveEvent,
  rejectEvent
} = require('../controllers/adminController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All admin routes require authentication and admin role
router.use(protect, authorize('admin'));

// Dashboard
router.get('/metrics', getPlatformMetrics);
router.get('/users', listUsers);

// Organizer applications
router.get('/organizers/pending', getPendingOrganizers);
router.put('/organizers/:id/approve', approveOrganizer);
router.put('/organizers/:id/reject', rejectOrganizer);

// Event approvals
router.get('/events/pending', getPendingEvents);
router.put('/events/:id/approve', approveEvent);
router.put('/events/:id/reject', rejectEvent);

module.exports = router;
