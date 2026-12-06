import mongoose from 'mongoose';

const inviteCodeSchema = new mongoose.Schema(
  {
    codeHash: {
      type: String,
      required: true,
      select: false
    },
    used: {
      type: Boolean,
      default: false,
      required: true
    },
    usedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    usedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

inviteCodeSchema.index({ used: 1 });

export default mongoose.model('InviteCode', inviteCodeSchema);
