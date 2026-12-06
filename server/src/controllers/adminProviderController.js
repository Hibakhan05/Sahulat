import ProviderProfile from '../models/ProviderProfile.js';
import {
  rejectProviderProfile,
  verifyProviderProfile
} from '../services/providerService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listApplications = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const profiles = await ProviderProfile.find(filter)
    .populate({ path: 'user', select: 'name email phone area' })
    .populate({ path: 'verifiedBy', select: 'name email' })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { profiles }
  });
});

export const verify = asyncHandler(async (req, res) => {
  const profile = await verifyProviderProfile(req.params.id, req.user._id);
  await profile.populate({ path: 'user', select: 'name email phone area' });

  res.status(200).json({
    success: true,
    message: 'Provider verified.',
    data: { profile }
  });
});

export const reject = asyncHandler(async (req, res) => {
  const profile = await rejectProviderProfile(
    req.params.id,
    req.user._id,
    req.body.reason
  );
  await profile.populate({ path: 'user', select: 'name email phone area' });

  res.status(200).json({
    success: true,
    message: 'Provider application rejected.',
    data: { profile }
  });
});
