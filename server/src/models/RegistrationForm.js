const mongoose = require('mongoose');

const FIELD_TYPES = [
  'text',
  'textarea',
  'email',
  'phone',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date',
];

const fieldValidationSchema = new mongoose.Schema(
  {
    minLength: { type: Number, min: 0 },
    maxLength: { type: Number, min: 0 },
    min: { type: Number },
    max: { type: Number },
  },
  { _id: false }
);

const formFieldSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, 'Field key is required'],
      trim: true,
    },
    label: {
      type: String,
      required: [true, 'Field label is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: FIELD_TYPES,
      required: [true, 'Field type is required'],
    },
    required: {
      type: Boolean,
      default: false,
    },
    options: {
      type: [String],
      default: [],
    },
    placeholder: {
      type: String,
      trim: true,
      default: '',
    },
    validation: {
      type: fieldValidationSchema,
      default: () => ({}),
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { _id: false }
);

const registrationFormSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
      unique: true,
    },
    fields: {
      type: [formFieldSchema],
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

const RegistrationForm = mongoose.model('RegistrationForm', registrationFormSchema);
RegistrationForm.FIELD_TYPES = FIELD_TYPES;

module.exports = RegistrationForm;
