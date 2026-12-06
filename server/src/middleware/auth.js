import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.get('authorization');
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice(7).trim()
    : '';

  if (!token) {
    throw httpError(401, 'Authentication required.');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw httpError(401, 'Invalid or expired token.');
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.id !== 'string' ||
    !mongoose.isValidObjectId(payload.id)
  ) {
    throw httpError(401, 'Invalid or expired token.');
  }

  const user = await User.findById(payload.id);
  if (!user) {
    throw httpError(401, 'Authentication required.');
  }

  req.user = user;
  next();
});

export function authorize(...roles) {
  return function checkRole(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(httpError(403, 'You are not allowed to perform this action.'));
    }

    next();
  };
}
