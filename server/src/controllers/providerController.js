import ProviderProfile from '../models/ProviderProfile.js';
import {
  applyProviderProfile,
  findVerifiedProviders
} from '../services/providerService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const apply = asyncHandler(async (req, res) => {
  const profile = await applyProviderProfile({
    userId: req.user._id,
    category: req.body.category,
    bio: req.body.bio,
    files: req.files || []
  });

  res.status(200).json({
    success: true,
    message: 'Provider application submitted for review.',
    data: { profile }
  });
});

export const me = asyncHandler(async (req, res) => {
  const profile = await ProviderProfile.findOne({ user: req.user._id });
  if (!profile) {
    throw httpError(404, 'Provider profile not found.');
  }

  res.status(200).json({
    success: true,
    data: { profile }
  });
});

export const listVerified = asyncHandler(async (req, res) => {
  const providers = await findVerifiedProviders({
    category: req.query.category,
    area: req.query.area
  });

  res.status(200).json({
    success: true,
    data: { providers }
  });
});
