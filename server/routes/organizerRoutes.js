
const express = require('express');
const router = express.Router();

const {
  applyForOrganizer,
  getApplicationStatus,
  getOrganizerStats,
  getMyEvents
} = require('../controllers/organizerController');

const { protect } = require('../middleware/authMiddleware');
const { requireApprovedOrganizer } = require('../middleware/organizerGuard');

router.post('/apply', protect, applyForOrganizer);
router.get('/status', protect, getApplicationStatus);

router.get('/events', protect, requireApprovedOrganizer, getMyEvents);
router.get('/dashboard/stats', protect, requireApprovedOrganizer, getOrganizerStats);

module.exports = router;
