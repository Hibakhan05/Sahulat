import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ['customer', 'provider', 'admin'],
      default: 'customer',
      required: true
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30
    },
    area: {
      type: String,
      trim: true,
      maxlength: 100
    },
    profilePictureUrl: {
      type: String,
      trim: true
    },
    profilePicturePublicId: {
      type: String,
      trim: true
    },
    walletBalance: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
