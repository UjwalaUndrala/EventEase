const express = require('express');
const router = express.Router();
const {
  getPendingOrganizers,
  approveOrganizer,
  rejectOrganizer,
  getPlatformMetrics,
  listUsers
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All admin routes require authentication and admin role
router.use(protect, authorize('admin'));

router.get('/metrics', getPlatformMetrics);
router.get('/users', listUsers);
router.get('/organizers/pending', getPendingOrganizers);
router.put('/organizers/:id/approve', approveOrganizer);
router.put('/organizers/:id/reject', rejectOrganizer);

module.exports = router;
