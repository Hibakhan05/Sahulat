import mongoose from 'mongoose';
import { BOOKING_STATUSES } from './Booking.js';

const bookingStatusHistorySchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true
    },
    from: {
      type: String,
      enum: BOOKING_STATUSES,
      default: null
    },
    to: {
      type: String,
      enum: BOOKING_STATUSES,
      required: true
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changedByRole: {
      type: String,
      enum: ['customer', 'provider', 'admin'],
      required: true
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 1000
    },
    at: {
      type: Date,
      default: Date.now,
      required: true
    }
  },
  { versionKey: false }
);

// History is append-only, including writes made through document methods.
bookingStatusHistorySchema.pre('save', function preventHistoryEdits() {
  if (!this.isNew) {
    throw new Error('Booking status history is append-only.');
  }
});

const immutableQuery = function preventHistoryQueryMutation() {
  throw new Error('Booking status history is append-only.');
};

for (const operation of [
  'updateOne',
  'updateMany',
  'replaceOne',
  'findOneAndUpdate',
  'findOneAndReplace',
  'deleteOne',
  'deleteMany',
  'findOneAndDelete'
]) {
  bookingStatusHistorySchema.pre(operation, immutableQuery);
}

bookingStatusHistorySchema.pre(
  'deleteOne',
  { document: true, query: false },
  immutableQuery
);

bookingStatusHistorySchema.index({ booking: 1, at: 1 });

export default mongoose.model(
  'BookingStatusHistory',
  bookingStatusHistorySchema
);
