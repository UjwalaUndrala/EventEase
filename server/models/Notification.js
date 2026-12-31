
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['NEW_EVENT'],
      default: 'NEW_EVENT'
    },
    link: {
      type: String,
      default: '/dashboard/explore'
    },
    isRead: {
      type: Boolean,
      default: false
    },
    emailStatus: {
      type: String,
      enum: ['not_sent', 'sent', 'failed', 'skipped'],
      default: 'not_sent'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate notifications for the same event and student.
notificationSchema.index(
  { recipient: 1, event: 1, type: 1 },
  { unique: true }
);

// Quickly retrieve a student's latest notifications.
notificationSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
