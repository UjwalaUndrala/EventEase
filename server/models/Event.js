const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an event title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    shortDescription: {
      type: String,
      required: [true, 'Please provide a short summary'],
      trim: true,
      maxlength: [250, 'Short summary cannot exceed 250 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide detailed event information']
    },
    category: {
      type: String,
      required: [true, 'Please select an event category'],
      enum: [
        'hackathon',
        'workshop',
        'symposium',
        'coding',
        'cultural',
        'sports',
        'webinar',
        'other'
      ]
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    college: {
      type: String,
      required: [true, 'Please provide the host college/institution'],
      trim: true
    },
    venue: {
      mode: {
        type: String,
        enum: ['offline', 'online', 'hybrid'],
        default: 'offline'
      },
      location: {
        type: String,
        required: [true, 'Please specify the venue hall, link or room'],
        trim: true
      },
      address: {
        type: String,
        trim: true,
        default: ''
      }
    },
    bannerUrl: {
      type: String,
      default: ''
    },
    startDate: {
      type: Date,
      required: [true, 'Please provide the event start date and time']
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide the event end date and time']
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Please set a registration deadline']
    },
    capacity: {
      type: Number,
      required: [true, 'Please specify total capacity'],
      min: [1, 'Capacity must be at least 1']
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0
    },
    registrationFee: {
      type: Number,
      default: 0,
      min: 0
    },
    tags: [{
      type: String,
      trim: true
    }],
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'rejected', 'cancelled', 'completed'],
      default: 'draft'
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    rejectionReason: { type: String, default: '' },
    prizes: [
      {
        position: { type: String, trim: true },
        reward: { type: String, trim: true }
      }
    ],
    rules: [{
      type: String,
      trim: true
    }],
    contactEmail: {
      type: String,
      required: [true, 'Please provide a coordinator contact email'],
      trim: true
    },
    contactPhone: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Search & Filtering Indexes
eventSchema.index({ title: 'text', description: 'text', college: 'text', tags: 'text' });
eventSchema.index({ category: 1, status: 1, startDate: 1 });
eventSchema.index({ organizer: 1 });
eventSchema.index({ registrationDeadline: 1 });

const Event = mongoose.model('Event', eventSchema);
module.exports = Event;
