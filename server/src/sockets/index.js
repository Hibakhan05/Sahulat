import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import ProviderProfile from '../models/ProviderProfile.js';
import User from '../models/User.js';

let io;

export function providerMatchRoom(category, area) {
  return `category-area:${encodeURIComponent(category)}:${encodeURIComponent(area)}`;
}

export function init(socketServer) {
  io = socketServer;

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== 'string' || !token) {
      return next(new Error('Authentication failed.'));
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      return next(new Error('Authentication failed.'));
    }

    if (
      !payload ||
      typeof payload !== 'object' ||
      typeof payload.id !== 'string' ||
      !mongoose.isValidObjectId(payload.id)
    ) {
      return next(new Error('Authentication failed.'));
    }

    try {
      const user = await User.findById(payload.id).select('role area');
      if (!user) {
        return next(new Error('Authentication failed.'));
      }

      const identity = {
        id: user._id.toString(),
        role: user.role,
        area: user.area || null
      };

      if (user.role === 'provider') {
        const profile = await ProviderProfile.findOne({ user: user._id });
        if (profile) {
          identity.category = profile.category;
          identity.providerVerified = profile.status === 'verified';
        }
      }

      socket.user = identity;
      next();
    } catch {
      next(new Error('Authentication failed.'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);
    socket.join(`role:${socket.user.role}`);

    if (socket.user.role === 'provider' && socket.user.category) {
      socket.join(`category:${socket.user.category}`);

      if (socket.user.providerVerified && socket.user.area) {
        socket.join(
          providerMatchRoom(socket.user.category, socket.user.area)
        );
      }
    }
  });

  return io;
}

const noopIO = {
  to() { return noopIO; },
  in() { return noopIO; },
  emit() { return true; }
};

export function getIO() {
  return io || noopIO;
}
