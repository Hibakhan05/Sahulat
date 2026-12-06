import { Readable } from 'node:stream';
import bcrypt from 'bcryptjs';
import cloudinary from '../config/cloudinary.js';
import User from '../models/User.js';
import { httpError } from '../utils/httpError.js';

function uploadProfileImage(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'sahulat/profile-pictures', resource_type: 'image' },
      (error, result) => {
        if (error) {
          return reject(new Error('Profile picture upload failed.', { cause: error }));
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );

    Readable.from([file.buffer]).pipe(stream);
  });
}

async function removeProfileImage(publicId) {
  try {
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    if (result.result === 'error') {
      console.error('A profile picture could not be removed from Cloudinary.');
    }
  } catch (error) {
    console.error('A profile picture could not be removed from Cloudinary.');
  }
}

export async function updateUserProfile(userId, fields, file) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw httpError(404, 'User not found.');
  }

  if (fields.name !== undefined) user.name = fields.name;
  if (fields.email !== undefined && fields.email !== user.email) {
    const existing = await User.exists({ email: fields.email, _id: { $ne: userId } });
    if (existing) {
      throw httpError(409, 'An account with that email already exists.');
    }
    user.email = fields.email;
  }
  if (fields.phone !== undefined) user.phone = fields.phone;
  if (fields.area !== undefined) user.area = fields.area;

  if (fields.currentPassword || fields.newPassword) {
    if (!fields.currentPassword || !fields.newPassword) {
      throw httpError(400, 'Enter your current password and a new password together.');
    }
    if (!(await bcrypt.compare(fields.currentPassword, user.passwordHash))) {
      throw httpError(400, 'Current password is incorrect.');
    }
    user.passwordHash = await bcrypt.hash(fields.newPassword, 12);
  }

  const uploaded = file ? await uploadProfileImage(file) : null;
  const previousPublicId = user.profilePicturePublicId;
  if (uploaded) {
    user.profilePictureUrl = uploaded.url;
    user.profilePicturePublicId = uploaded.publicId;
  }

  try {
    await user.save();
  } catch (error) {
    if (uploaded) await removeProfileImage(uploaded.publicId);
    throw error;
  }

  if (uploaded && previousPublicId) {
    await removeProfileImage(previousPublicId);
  }

  return user;
}
