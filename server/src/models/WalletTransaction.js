import mongoose from 'mongoose';

const walletTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    type: {
      type: String,
      enum: ['debit', 'credit', 'topup'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'success', 'failed'],
      default: 'pending',
      required: true
    },
    idempotencyKey: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 64
    },
    balanceAfter: {
      type: Number,
      min: 0,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false }
);

walletTransactionSchema.index(
  { user: 1, idempotencyKey: 1 },
  { unique: true }
);
walletTransactionSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('WalletTransaction', walletTransactionSchema);
