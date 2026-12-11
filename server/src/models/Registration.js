const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Participant name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Participant email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
    },
    ticketCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TicketCategory',
      required: [true, 'Ticket category reference is required'],
    },
    registrationId: {
      type: String,
      required: [true, 'Registration ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    answers: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    participant: {
      type: participantSchema,
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

registrationSchema.index({ event: 1, 'participant.email': 1 }, { unique: true });
registrationSchema.index({ event: 1, createdAt: -1 });
registrationSchema.index({ event: 1, ticketCategory: 1, createdAt: -1 });
registrationSchema.index({ event: 1, 'participant.name': 1 });
registrationSchema.index({ event: 1, 'participant.phone': 1 });
registrationSchema.index({
  'participant.name': 'text',
  'participant.email': 'text',
  'participant.phone': 'text',
});

const Registration = mongoose.model('Registration', registrationSchema);

module.exports = Registration;
