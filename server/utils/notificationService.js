
const User = require('../models/User');
const Notification = require('../models/Notification');
const sendEmail = require('./emailService');

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return entities[char];
  });

const notifyStudentsAboutNewEvent = async (event) => {
  try {
    // Get all active student accounts.
    const students = await User.find({
      role: 'student',
      isActive: true
    }).select('name email notificationPreferences');

    const results = {
      totalStudents: students.length,
      notificationsCreated: 0,
      emailsSent: 0,
      emailsFailed: 0,
      skipped: 0
    };

    const clientUrl = (
      process.env.CLIENT_URL || 'http://localhost:5173'
    ).replace(/\/$/, '');

    const eventLink = `${clientUrl}/events/${event._id}`;

    for (const student of students) {
      const preferences = student.notificationPreferences || {};

      // Existing accounts without saved preferences use both channels.
      const emailEnabled = preferences.email !== false;
      const inAppEnabled = preferences.inApp !== false;

      // Skip students who disabled both channels.
      if (!emailEnabled && !inAppEnabled) {
        results.skipped++;
        continue;
      }

      try {
        // Create the notification only once for this student and event.
        const notification = await Notification.create({
          recipient: student._id,
          event: event._id,
          title: 'New Event Published!',
          message: `${event.title} is now available. Register before the deadline.`,
          type: 'NEW_EVENT',
          link: `/events/${event._id}`,
          emailStatus: emailEnabled ? 'not_sent' : 'skipped'
        });

        results.notificationsCreated++;

        // Send email only if the student enabled email notifications.
        if (emailEnabled) {
          const emailSent = await sendEmail({
            to: student.email,
            subject: `New Event on EventEase: ${event.title}`,
            html: `
              <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                <h2>New Event Published on EventEase!</h2>
                <p>Hello ${escapeHtml(student.name)},</p>
                <p>A new event has been published:</p>
                <h3>${escapeHtml(event.title)}</h3>
                <p>${escapeHtml(event.shortDescription || '')}</p>
                <p><strong>College:</strong> ${escapeHtml(event.college || '')}</p>
                <p>
                  <a href="${eventLink}"
                     style="background:#2563eb;color:white;padding:10px 16px;
                            text-decoration:none;border-radius:6px;">
                    View Event
                  </a>
                </p>
                <p>Thank you for using EventEase!</p>
              </div>
            `
          });

          notification.emailStatus = emailSent ? 'sent' : 'failed';
          await notification.save();

          if (emailSent) {
            results.emailsSent++;
          } else {
            results.emailsFailed++;
          }
        }
      } catch (error) {
        // A problem with one student must not stop other notifications.
        if (error.code === 11000) {
          console.log(`[Notification] Already exists for ${student.email}`);
        } else {
          console.error(
            `[Notification] Failed for ${student.email}:`,
            error.message
          );
        }
      }
    }

    console.log('[Notification] New event notification results:', results);
    return results;
  } catch (error) {
    console.error('[Notification] Service failed:', error.message);
    throw error;
  }
};

module.exports = { notifyStudentsAboutNewEvent };
