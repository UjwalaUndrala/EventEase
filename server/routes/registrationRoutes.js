const express = require('express');
const router = express.Router();

const {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventParticipants,
  checkInParticipant,
  downloadCertificate
} = require('../controllers/registrationController');

const { protect } = require('../middleware/authMiddleware');

// Student endpoints
router.post('/', protect, registerForEvent);
router.get('/my', protect, getMyRegistrations);
router.get('/:id/certificate', protect, downloadCertificate);
router.put('/:id/cancel', protect, cancelRegistration);

// Organizer/Admin participant management endpoints
router.get('/event/:eventId', protect, getEventParticipants);
router.put('/:ticketCode/checkin', protect, checkInParticipant);

module.exports = router;