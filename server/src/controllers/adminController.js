import {
  findAdminBookings,
  findAdminUsers,
  getAdminStats
} from '../services/adminService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const stats = asyncHandler(async (req, res) => {
  const data = await getAdminStats();
  res.status(200).json({ success: true, data });
});

export const bookings = asyncHandler(async (req, res) => {
  const data = await findAdminBookings(req.query);
  res.status(200).json({ success: true, data });
});

export const users = asyncHandler(async (req, res) => {
  const data = await findAdminUsers(req.query);
  res.status(200).json({ success: true, data });
});
