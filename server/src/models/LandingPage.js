const mongoose = require('mongoose');

const SECTION_TYPES = [
  'about',
  'schedule',
  'speakers',
  'sponsors',
  'venue',
  'faqs',
  'contact',
];

const themeSchema = new mongoose.Schema(
  {
    primaryColor: { type: String, trim: true, default: '#2563eb' },
    fontFamily: { type: String, trim: true, default: 'Inter' },
    background: { type: String, trim: true, default: '#ffffff' },
  },
  { _id: false }
);

const heroSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true, default: '' },
    subheading: { type: String, trim: true, default: '' },
    bannerImage: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const sectionSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Section id is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: SECTION_TYPES,
      required: [true, 'Section type is required'],
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { _id: false }
);

const landingPageSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
      unique: true,
    },
    template: {
      type: String,
      trim: true,
      default: 'modern',
    },
    theme: {
      type: themeSchema,
      default: () => ({}),
    },
    hero: {
      type: heroSchema,
      default: () => ({}),
    },
    highlights: {
      type: [String],
      default: [],
    },
    sections: {
      type: [sectionSchema],
      default: [],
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

const LandingPage = mongoose.model('LandingPage', landingPageSchema);
LandingPage.SECTION_TYPES = SECTION_TYPES;

module.exports = LandingPage;
