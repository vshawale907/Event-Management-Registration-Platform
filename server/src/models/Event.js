const mongoose = require('mongoose');

const organizerSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const contactSchema = new mongoose.Schema(
  {
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    org: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization reference is required'],
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 10000,
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true,
      maxlength: 100,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Event venue is required'],
      trim: true,
      maxlength: 300,
    },
    mode: {
      type: String,
      enum: ['online', 'offline'],
      default: 'offline',
    },
    organizer: {
      type: organizerSchema,
      default: () => ({}),
    },
    contact: {
      type: contactSchema,
      default: () => ({}),
    },
    banner: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    videoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'cancelled'],
      default: 'draft',
    },
    registrationStart: {
      type: Date,
      default: null,
    },
    registrationEnd: {
      type: Date,
      default: null,
    },
    maxRegistrations: {
      type: Number,
      min: 1,
      default: null,
    },
    registrationsCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    isTakenDown: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

eventSchema.index({ slug: 1 }, { unique: true, sparse: true });
eventSchema.index({ org: 1, createdAt: -1 });
eventSchema.index({ org: 1, status: 1 });
eventSchema.index({ status: 1, isTakenDown: 1 });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
