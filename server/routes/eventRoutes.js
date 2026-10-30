const express = require('express');
const router = express.Router();
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');
const { requireApprovedOrganizer } = require('../middleware/organizerGuard');
const { checkEventOwnership } = require('../middleware/ownershipMiddleware');

// Public routes
router.get('/', getEvents);
router.get('/:id', getEventById);

// Protected routes (Organizers / Admins)
router.post('/', protect, requireApprovedOrganizer, createEvent);
router.put('/:id', protect, checkEventOwnership, updateEvent);
router.delete('/:id', protect, checkEventOwnership, deleteEvent);

module.exports = router;
