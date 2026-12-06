import mongoose from 'mongoose';

export const BOOKING_STATUSES = [
  'Requested',
  'Accepted',
  'On the way',
  'In Progress',
  'Completed',
  'Cancelled'
];

const bookingSchema = new mongoose.Schema(
  {
    trackingNo: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    area: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    scheduledAt: {
      type: Date,
      required: true
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Requested',
      required: true
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid'],
      default: 'unpaid',
      required: true
    },
    paymentRef: {
      type: String,
      default: null,
      trim: true
    }
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1, status: 1 });
bookingSchema.index({ provider: 1, status: 1 });
bookingSchema.index({ category: 1, area: 1, status: 1 });

export default mongoose.model('Booking', bookingSchema);
