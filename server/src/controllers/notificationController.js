import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const list = asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }),
    Notification.countDocuments({ user: req.user._id, read: false })
  ]);

  res.status(200).json({
    success: true,
    data: { notifications, unreadCount }
  });
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: { read: true } },
    { new: true, runValidators: true }
  );

  if (!notification) {
    throw httpError(404, 'Notification not found.');
  }

  res.status(200).json({
    success: true,
    data: { notification }
  });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { user: req.user._id, read: false },
    { $set: { read: true } }
  );

  res.status(200).json({
    success: true,
    data: { updatedCount: result.modifiedCount }
  });
});
