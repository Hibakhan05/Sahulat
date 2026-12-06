import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import {
  createAdminWithInvite,
  createPasswordHash,
  createToken,
  safeUser
} from '../services/authService.js';
import { updateUserProfile } from '../services/profileService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'customer', phone, area } = req.body;
  const passwordHash = await createPasswordHash(password);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
    phone,
    area
  });

  res.status(201).json({
    success: true,
    message: 'Account registered.',
    data: { user: safeUser(user) }
  });
});

export const registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, inviteCode, phone, area } = req.body;
  const user = await createAdminWithInvite(
    { name, email, password, phone, area },
    inviteCode
  );

  res.status(201).json({
    success: true,
    message: 'Admin account registered.',
    data: { user: safeUser(user) }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordMatches =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordMatches) {
    throw httpError(401, 'Invalid email or password.');
  }

  res.status(200).json({
    success: true,
    data: {
      token: createToken(user),
      user: safeUser(user)
    }
  });
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: safeUser(req.user) }
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user._id, req.body, req.file);
  res.status(200).json({
    success: true,
    message: 'Profile updated.',
    data: { user: safeUser(user) }
  });
});
