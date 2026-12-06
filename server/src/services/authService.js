import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import InviteCode from '../models/InviteCode.js';
import User from '../models/User.js';
import { httpError } from '../utils/httpError.js';

export function createPasswordHash(password) {
  return bcrypt.hash(password, 12);
}

export function createToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || null,
    area: user.area || null,
    profilePictureUrl: user.profilePictureUrl || null,
    walletBalance: user.walletBalance,
    createdAt: user.createdAt
  };
}

export async function createAdminWithInvite(userFields, inviteCode) {
  const passwordHash = await createPasswordHash(userFields.password);
  const session = await mongoose.startSession();
  let admin;

  try {
    await session.withTransaction(async () => {
      const invites = await InviteCode.find({ used: false })
        .select('+codeHash')
        .session(session);

      let matchingInvite;
      for (const invite of invites) {
        if (await bcrypt.compare(inviteCode, invite.codeHash)) {
          matchingInvite = invite;
          break;
        }
      }

      if (!matchingInvite) {
        throw httpError(403, 'Invalid or already used invite code.');
      }

      const [createdAdmin] = await User.create(
        [
          {
            name: userFields.name,
            email: userFields.email,
            passwordHash,
            role: 'admin',
            phone: userFields.phone,
            area: userFields.area
          }
        ],
        { session }
      );

      const claim = await InviteCode.updateOne(
        { _id: matchingInvite._id, used: false },
        {
          $set: {
            used: true,
            usedBy: createdAdmin._id,
            usedAt: new Date()
          }
        },
        { session }
      );

      if (claim.modifiedCount !== 1) {
        throw httpError(409, 'Invite code has already been used.');
      }

      admin = createdAdmin;
    });
  } finally {
    await session.endSession();
  }

  return admin;
}
