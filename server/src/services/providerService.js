import { Readable } from 'node:stream';
import cloudinary from '../config/cloudinary.js';
import ProviderProfile from '../models/ProviderProfile.js';
import User from '../models/User.js';
import { notify } from './notify.js';
import { httpError } from '../utils/httpError.js';

function uploadToCloudinary(file) {
  const resourceType =
    file.mimetype === 'application/pdf' ? 'raw' : 'image';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'sahulat/provider-documents',
        resource_type: resourceType
      },
      (error, result) => {
        if (error) {
          return reject(
            new Error('Provider document upload failed.', { cause: error })
          );
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          type: file.mimetype
        });
      }
    );

    Readable.from([file.buffer]).pipe(stream);
  });
}

async function removeCloudinaryDocuments(documents) {
  const results = await Promise.allSettled(
    documents.map((document) =>
      cloudinary.uploader.destroy(document.publicId, {
        resource_type:
          document.type === 'application/pdf' ? 'raw' : 'image'
      })
    )
  );

  if (results.some((result) => result.status === 'rejected')) {
    console.error('One or more provider documents could not be removed.');
  }
}

export async function applyProviderProfile({ userId, category, bio, files }) {
  const existing = await ProviderProfile.findOne({ user: userId });
  const uploaded = [];

  try {
    for (const file of files) {
      uploaded.push(await uploadToCloudinary(file));
    }

    const documents = uploaded.length
      ? uploaded
      : existing?.documents || [];

    const profile = await ProviderProfile.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          category,
          bio,
          documents,
          status: 'pending',
          rejectionReason: null,
          verifiedBy: null,
          verifiedAt: null
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    if (uploaded.length && existing?.documents.length) {
      await removeCloudinaryDocuments(existing.documents);
    }

    return profile;
  } catch (error) {
    if (uploaded.length) {
      await removeCloudinaryDocuments(uploaded);
    }
    throw error;
  }
}

export async function findVerifiedProviders({ category, area }) {
  let matchingUserIds;

  if (area) {
    matchingUserIds = await User.distinct('_id', { role: 'provider', area });
  }

  const filter = { status: 'verified' };
  if (category) filter.category = category;
  if (matchingUserIds) filter.user = { $in: matchingUserIds };

  const profiles = await ProviderProfile.find(filter)
    .populate({ path: 'user', select: 'name area' })
    .sort({ createdAt: -1 })
    .lean();

  return profiles
    .filter((profile) => profile.user)
    .map((profile) => ({
      id: profile.user._id.toString(),
      name: profile.user.name,
      area: profile.user.area || null,
      category: profile.category,
      bio: profile.bio || '',
      verified: true
    }));
}

export async function verifyProviderProfile(profileId, adminId) {
  const profile = await ProviderProfile.findByIdAndUpdate(
    profileId,
    {
      $set: {
        status: 'verified',
        verifiedBy: adminId,
        verifiedAt: new Date()
      },
      $unset: { rejectionReason: 1 }
    },
    { new: true, runValidators: true }
  );

  if (!profile) {
    throw httpError(404, 'Provider profile not found.');
  }

  await notify(profile.user, {
    type: 'provider_verified',
    title: 'Provider application approved',
    message: 'Your provider profile has been verified.'
  });

  return profile;
}

export async function rejectProviderProfile(profileId, adminId, reason) {
  const profile = await ProviderProfile.findByIdAndUpdate(
    profileId,
    {
      $set: {
        status: 'rejected',
        rejectionReason: reason,
        verifiedBy: adminId,
        verifiedAt: null
      }
    },
    { new: true, runValidators: true }
  );

  if (!profile) {
    throw httpError(404, 'Provider profile not found.');
  }

  await notify(profile.user, {
    type: 'provider_rejected',
    title: 'Provider application needs changes',
    message: reason
  });

  return profile;
}
