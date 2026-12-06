import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    type: {
      type: String,
      enum: ['application/pdf', 'image/jpeg', 'image/png'],
      required: true
    }
  },
  { _id: false }
);

const providerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 2000
    },
    documents: {
      type: [documentSchema],
      default: []
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      required: true
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 1000
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    verifiedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

providerProfileSchema.index({ status: 1, category: 1 });

export default mongoose.model('ProviderProfile', providerProfileSchema);
