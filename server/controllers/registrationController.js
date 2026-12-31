const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ApiError = require('../utils/apiError');
const { sendResponse } = require('../utils/apiResponse');
const generateTicketCode = require('../utils/generateTicketCode');
const sendEmail = require('../utils/emailService');
const PDFDocument = require('pdfkit');

// @desc    Register a student for an event (Atomic Capacity & Deadline Validation)
// @route   POST /api/registrations
// @access  Private (Student)
const registerForEvent = async (req, res, next) => {
  const { eventId } = req.body;

  if (!eventId) {
    return next(new ApiError(400, 'Please specify an event ID to register.'));
  }

  // Pre-check for duplicate registration to fail fast before atomic increment
  const alreadyRegistered = await Registration.findOne({
    event: eventId,
    student: req.user._id,
    status: { $ne: 'cancelled' }
  });

  if (alreadyRegistered) {
    return next(new ApiError(400, 'You are already registered for this event. Check your My Registrations page.'));
  }

  // 1. ATOMIC SEAT RESERVATION
  // Reserves seat ONLY IF capacity is not exceeded and deadline is strictly in the future
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',
      registrationDeadline: { $gt: new Date() },
      $expr: { $lt: ['$registeredCount', '$capacity'] }
    },
    { $inc: { registeredCount: 1 } },
    { new: true }
  );

  if (!updatedEvent) {
    // Determine precise reason for user feedback
    const event = await Event.findById(eventId);
    if (!event) {
      return next(new ApiError(404, 'Event not found.'));
    }
    if (event.status !== 'published') {
      return next(new ApiError(400, 'This event is not open for registration.'));
    }
    if (new Date() >= new Date(event.registrationDeadline)) {
      return next(new ApiError(400, 'Registration deadline for this event has passed.'));
    }
    if (event.registeredCount >= event.capacity) {
      return next(new ApiError(400, 'This event has reached full capacity. No seats available.'));
    }
    return next(new ApiError(400, 'Unable to register for this event.'));
  }

  // 2. CREATE REGISTRATION RECORD
  try {
    const ticketCode = generateTicketCode(updatedEvent.category);

    const registration = await Registration.create({
      event: eventId,
      student: req.user._id,
      ticketCode,
      status: 'confirmed',
      studentSnapshot: {
        name: req.user.name,
        email: req.user.email,
        college: req.user.college,
        department: req.user.department || '',
        phone: req.user.phone || ''
      }
    });

    const populatedRegistration = await Registration.findById(registration._id).populate({
      path: 'event',
      select: 'title category college venue startDate endDate bannerUrl'
    });

    // Send registration confirmation email (without blocking registration)
    sendEmail({
      to: req.user.email,
      subject: `Registration Confirmed - ${updatedEvent.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #4F46E5;">EventEase - Registration Confirmed!</h2>

          <p>Hello ${req.user.name},</p>

          <p>Your registration has been successfully confirmed.</p>

          <h3>${updatedEvent.title}</h3>

          <p><strong>Event Category:</strong> ${updatedEvent.category}</p>

          <p><strong>Your Ticket Code:</strong></p>
          <h2 style="color: #4F46E5;">${ticketCode}</h2>

          <p>Please keep your ticket code safe. You will need it for event check-in.</p>

          <p>Thank you for using EventEase!</p>
          <p>Best regards,<br/>EventEase Team</p>
        </div>
      `
    }).catch(error => {
      console.error('[Email] Registration notification error:', error.message);
    });

    return sendResponse(res, 201, 'Registration confirmed! Your e-ticket has been generated.', {
      registration: populatedRegistration,
      remainingSeats: updatedEvent.capacity - updatedEvent.registeredCount
    });
  } catch (err) {
    // ROLLBACK: If registration insertion fails (e.g. race condition duplicate key error), decrement count
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });

    if (err.code === 11000) {
      return next(new ApiError(400, 'You are already registered for this event.'));
    }
    next(err);
  }
};

// @desc    Cancel a registration and release seat capacity atomically
// @route   PUT /api/registrations/:id/cancel
// @access  Private (Student Owner)
const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return next(new ApiError(404, 'Registration record not found.'));
    }

    if (registration.student.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ApiError(403, 'Permission denied. You can only cancel your own registrations.'));
    }

    if (registration.status === 'cancelled') {
      return next(new ApiError(400, 'This registration has already been cancelled.'));
    }

    registration.status = 'cancelled';
    await registration.save();

    // Atomically release capacity back to event
    await Event.findByIdAndUpdate(registration.event, {
      $inc: { registeredCount: -1 }
    });

    return sendResponse(res, 200, 'Registration cancelled successfully. Seat capacity updated.', {
      registration
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations for logged in student
// @route   GET /api/registrations/my
// @access  Private (Student)
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ student: req.user._id })
      .populate({
        path: 'event',
        populate: {
          path: 'organizer',
          select: 'name email college'
        }
      })
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Registrations retrieved successfully.', {
      count: registrations.length,
      registrations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get participants list for an event
// @route   GET /api/registrations/event/:eventId
// @access  Private (Organizer, Admin)
const getEventParticipants = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);

    if (!event) {
      return next(new ApiError(404, 'Event not found.'));
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'Permission denied: You can only view participants for your own events.'));
    }

    const participants = await Registration.find({ event: eventId })
      .populate('student', 'name email college department phone avatar')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Participant list retrieved.', {
      eventTitle: event.title,
      capacity: event.capacity,
      registeredCount: event.registeredCount,
      participants
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check-in participant at venue by ticket code
// @route   PUT /api/registrations/:ticketCode/checkin
// @access  Private (Organizer, Admin)
const checkInParticipant = async (req, res, next) => {
  try {
    const { ticketCode } = req.params;
    const registration = await Registration.findOne({ ticketCode: ticketCode.toUpperCase() }).populate('event');

    if (!registration) {
      return next(new ApiError(404, 'Invalid ticket code. Registration not found.'));
    }

    if (
      req.user.role !== 'admin' &&
      registration.event.organizer.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'Permission denied: This ticket belongs to an event organized by another user.'));
    }

    if (registration.status === 'cancelled') {
      return next(new ApiError(400, 'Cannot check-in. This registration was cancelled.'));
    }

    if (registration.status === 'attended') {
      return next(new ApiError(400, 'Participant is already checked in.'));
    }

    registration.status = 'attended';
    await registration.save();

    return sendResponse(res, 200, `Participant ${registration.studentSnapshot.name} checked in successfully.`, {
      registration
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download attendance certificate
// @route   GET /api/registrations/:id/certificate
// @access  Private (Student Owner, Admin)
const downloadCertificate = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id)
      .populate('event', 'title startDate college');

    if (!registration) {
      return next(new ApiError(404, 'Registration not found.'));
    }

    // Only the student who registered or an admin can download
    if (
      registration.student.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(new ApiError(403, 'You can only download your own certificate.'));
    }

    // Certificate is available only after attendance
    if (registration.status !== 'attended') {
      return next(new ApiError(403, 'Certificate is available only after event attendance is verified.'));
    }

    if (!registration.event) {
      return next(new ApiError(404, 'Event details not found.'));
    }

    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 50
    });

    const filename = `EventEase-Certificate-${registration.ticketCode}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );

    doc.pipe(res);

    // Certificate border
    doc.lineWidth(4)
      .strokeColor('#4F46E5')
      .rect(25, 25, 792, 545)
      .stroke();

    doc.lineWidth(1)
      .strokeColor('#C7D2FE')
      .rect(35, 35, 772, 525)
      .stroke();

    // Certificate content
    doc.moveDown(3);

    doc.font('Helvetica-Bold')
      .fontSize(18)
      .fillColor('#4F46E5')
      .text('EVENTEASE', { align: 'center' });

    doc.moveDown(1);

    doc.fontSize(32)
      .fillColor('#1E293B')
      .text('CERTIFICATE OF PARTICIPATION', { align: 'center' });

    doc.moveDown(1);

    doc.font('Helvetica')
      .fontSize(17)
      .fillColor('#475569')
      .text('This certificate is proudly presented to', { align: 'center' });

    doc.moveDown(0.7);

    doc.font('Helvetica-Bold')
      .fontSize(29)
      .fillColor('#4F46E5')
      .text(registration.studentSnapshot.name, { align: 'center' });

    doc.moveDown(0.8);

    doc.font('Helvetica')
      .fontSize(16)
      .fillColor('#475569')
      .text('for successfully attending the event', { align: 'center' });

    doc.moveDown(0.7);

    doc.font('Helvetica-Bold')
      .fontSize(23)
      .fillColor('#1E293B')
      .text(registration.event.title, { align: 'center' });

    doc.moveDown(1);

    const eventDate = registration.event.startDate
      ? new Date(registration.event.startDate).toLocaleDateString('en-IN')
      : 'Event date unavailable';

    doc.font('Helvetica')
      .fontSize(13)
      .fillColor('#475569')
      .text(`Event Date: ${eventDate}`, { align: 'center' });

    doc.moveDown(2);

    doc.fontSize(11)
      .text(`Certificate ID: ${registration.ticketCode}`, { align: 'center' });

    doc.moveDown(1);

    doc.font('Helvetica-Bold')
      .fontSize(14)
      .fillColor('#4F46E5')
      .text('EventEase Team', { align: 'center' });

    doc.end();

  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventParticipants,
  checkInParticipant,
  downloadCertificate
};
