const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    ticketCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true
    },
    registrationDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'attended'],
      default: 'confirmed'
    },
    studentSnapshot: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      college: { type: String, required: true },
      department: { type: String, default: '' },
      phone: { type: String, default: '' }
    }
  },
  {
    timestamps: true
  }
);

// Compound Unique Invariant: Prevent duplicate registrations per student for an event
registrationSchema.index({ student: 1, event: 1 }, { unique: true });
registrationSchema.index({ event: 1, status: 1 });
registrationSchema.index({ student: 1, status: 1 });

const Registration = mongoose.model('Registration', registrationSchema);
module.exports = Registration;
