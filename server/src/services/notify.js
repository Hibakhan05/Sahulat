import Notification from '../models/Notification.js';
import { getIO } from '../sockets/index.js';

export async function notify(userId, payload) {
  const notification = await Notification.create({
    user: userId,
    type: payload.type,
    title: payload.title,
    message: payload.message,
    booking: payload.booking || null
  });

  getIO().to(`user:${userId.toString()}`).emit('notification:new', notification);
  return notification;
}
