import WalletTransaction from '../models/WalletTransaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getWallet = asyncHandler(async (req, res) => {
  const transactions = await WalletTransaction.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100);

  res.status(200).json({
    success: true,
    data: {
      balance: req.user.walletBalance,
      transactions
    }
  });
});
