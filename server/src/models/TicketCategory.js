const mongoose = require('mongoose');

const ticketCategorySchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
    },
    name: {
      type: String,
      required: [true, 'Ticket category name is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    quantity: {
      type: Number,
      required: [true, 'Ticket quantity is required'],
      min: [1, 'Ticket quantity must be at least 1'],
    },
    sold: {
      type: Number,
      default: 0,
      min: 0,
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

ticketCategorySchema.index({ event: 1 });

const TicketCategory = mongoose.model('TicketCategory', ticketCategorySchema);

module.exports = TicketCategory;
