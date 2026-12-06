import mongoose from 'mongoose';
import Booking, { BOOKING_STATUSES } from '../models/Booking.js';
import BookingStatusHistory from '../models/BookingStatusHistory.js';
import Counter from '../models/Counter.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Service from '../models/Service.js';
import { getIO, providerMatchRoom } from '../sockets/index.js';
import { httpError } from '../utils/httpError.js';
import { notify } from './notify.js';

const providerTransitions = {
  Requested: ['Accepted'],
  Accepted: ['On the way'],
  'On the way': ['In Progress'],
  'In Progress': ['Completed'],
  Completed: [],
  Cancelled: []
};

async function notifyMatchingProviders(booking) {
  const profiles = await ProviderProfile.find({
    category: booking.category,
    status: 'verified'
  }).populate({ path: 'user', select: 'name area role' });

  const io = getIO();
  for (const profile of profiles) {
    const user = profile.user;
    if (!user || user.role !== 'provider' || user.area !== booking.area) {
      continue;
    }

    await notify(user._id, {
      type: 'booking_new',
      title: 'New service request',
      message: `${booking.trackingNo} is available in ${booking.area}.`,
      booking: booking._id
    });

    io.to(providerMatchRoom(profile.category, user.area)).emit('booking:new', {
      id: booking._id.toString(),
      trackingNo: booking.trackingNo,
      category: booking.category,
      area: booking.area,
      service: booking.service.name,
      scheduledAt: booking.scheduledAt,
      price: booking.price
    });
  }
}

export async function createBooking({ customer, serviceId, area, address, scheduledAt, notes }) {
  const session = await mongoose.startSession();
  let booking;

  try {
    await session.withTransaction(async () => {
      const service = await Service.findOne({
        _id: serviceId,
        isActive: true
      }).session(session);

      if (!service) {
        throw httpError(404, 'Active service not found.');
      }

      const counter = await Counter.findOneAndUpdate(
        { _id: 'booking' },
        { $inc: { seq: 1 } },
        { upsert: true, new: true, session }
      );
      const year = new Date().getFullYear();
      const trackingNo = `SH-${year}-${String(counter.seq).padStart(4, '0')}`;
      const [created] = await Booking.create(
        [
          {
            trackingNo,
            customer: customer._id,
            provider: null,
            service: service._id,
            category: service.category,
            area,
            address,
            scheduledAt,
            notes,
            price: service.basePrice,
            status: 'Requested'
          }
        ],
        { session }
      );

      await BookingStatusHistory.create(
        [
          {
            booking: created._id,
            from: null,
            to: 'Requested',
            changedBy: customer._id,
            changedByRole: customer.role
          }
        ],
        { session }
      );

      booking = created;
    });
  } finally {
    await session.endSession();
  }

  await booking.populate('service', 'name category');
  await notifyMatchingProviders(booking);
  return booking;
}

export async function getBookingForUser(bookingId, user) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw httpError(404, 'Booking not found.');
  }

  if (user.role === 'admin') {
    return booking;
  }

  if (user.role === 'customer') {
    if (!booking.customer.equals(user._id)) {
      throw httpError(403, 'You cannot access this booking.');
    }
    return booking;
  }

  if (user.role === 'provider') {
    if (booking.provider?.equals(user._id)) {
      return booking;
    }

    const profile = await ProviderProfile.findOne({ user: user._id });
    const isOpenMatch =
      booking.status === 'Requested' &&
      !booking.provider &&
      profile?.status === 'verified' &&
      profile.category === booking.category &&
      user.area === booking.area;

    if (isOpenMatch) {
      return booking;
    }
  }

  throw httpError(403, 'You cannot access this booking.');
}

export async function listBookings(user, { page, limit }) {
  const filter = {};

  if (user.role === 'customer') {
    filter.customer = user._id;
  } else if (user.role === 'provider') {
    const profile = await ProviderProfile.findOne({ user: user._id });
    const visibleBookings = [{ provider: user._id }];

    if (profile?.status === 'verified' && user.area) {
      visibleBookings.push({
        provider: null,
        status: 'Requested',
        category: profile.category,
        area: user.area
      });
    }
    filter.$or = visibleBookings;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('service', 'name category')
      .populate('provider', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Booking.countDocuments(filter)
  ]);

  return { bookings, page, limit, total };
}

export async function changeBookingStatus({
  bookingId,
  user,
  status,
  reason
}) {
  if (!BOOKING_STATUSES.includes(status)) {
    throw httpError(400, 'Invalid booking status.');
  }

  const session = await mongoose.startSession();
  let updatedBooking;
  let previousStatus;

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(bookingId).session(session);
      if (!booking) {
        throw httpError(404, 'Booking not found.');
      }
      if (booking.status === status) {
        throw httpError(400, 'Booking is already in that status.');
      }

      previousStatus = booking.status;
      const filter = { _id: booking._id, status: booking.status };
      const update = { $set: { status } };

      if (user.role === 'customer') {
        if (!booking.customer.equals(user._id)) {
          throw httpError(403, 'You cannot update this booking.');
        }
        if (
          status !== 'Cancelled' ||
          !['Requested', 'Accepted'].includes(booking.status)
        ) {
          throw httpError(400, 'Customers may only cancel before work begins.');
        }
        if (booking.paymentStatus === 'paid') {
          throw httpError(409, 'Paid bookings cannot be cancelled by customers.');
        }
        filter.customer = user._id;
        filter.paymentStatus = 'unpaid';
      } else if (user.role === 'provider') {
        const profile = await ProviderProfile.findOne({
          user: user._id,
          status: 'verified'
        }).session(session);

        if (!profile) {
          throw httpError(403, 'Provider verification is required.');
        }

        if (status === 'Accepted') {
          if (booking.status !== 'Requested' || booking.provider) {
            throw httpError(409, 'This booking is no longer available.');
          }
          if (profile.category !== booking.category) {
            throw httpError(403, 'This booking is outside your category.');
          }
          if (user.area !== booking.area) {
            throw httpError(403, 'This booking is outside your service area.');
          }
          filter.status = 'Requested';
          filter.provider = null;
          update.$set.provider = user._id;
        } else {
          if (!booking.provider?.equals(user._id)) {
            throw httpError(403, 'This booking is not assigned to you.');
          }
          if (!providerTransitions[booking.status]?.includes(status)) {
            throw httpError(400, 'Invalid provider status transition.');
          }
          filter.provider = user._id;
        }
      } else if (user.role === 'admin') {
        if (typeof reason !== 'string' || !reason.trim()) {
          throw httpError(400, 'Admins must provide an override reason.');
        }
        if (
          !['Requested', 'Cancelled'].includes(status) &&
          !booking.provider
        ) {
          throw httpError(400, 'Assign a provider before setting an active status.');
        }
        if (status === 'Requested') {
          update.$set.provider = null;
        }
      } else {
        throw httpError(403, 'You cannot update this booking.');
      }

      const changed = await Booking.findOneAndUpdate(filter, update, {
        new: true,
        runValidators: true,
        session
      });

      if (!changed) {
        throw httpError(409, 'Booking changed concurrently. Reload and retry.');
      }

      await BookingStatusHistory.create(
        [
          {
            booking: changed._id,
            from: previousStatus,
            to: status,
            changedBy: user._id,
            changedByRole: user.role,
            reason: reason?.trim()
          }
        ],
        { session }
      );

      updatedBooking = changed;
    });
  } finally {
    await session.endSession();
  }

  const recipients = new Set([
    updatedBooking.customer.toString(),
    updatedBooking.provider?.toString()
  ]);
  const io = getIO();
  const event = {
    bookingId: updatedBooking._id.toString(),
    trackingNo: updatedBooking.trackingNo,
    from: previousStatus,
    status: updatedBooking.status,
    reason: reason || null
  };

  for (const recipient of recipients) {
    if (!recipient) continue;

    await notify(recipient, {
      type: 'booking_status',
      title: 'Booking status updated',
      message: `${updatedBooking.trackingNo} is now ${updatedBooking.status}.`,
      booking: updatedBooking._id
    });
    io.to(`user:${recipient}`).emit('booking:statusChanged', event);
  }

  return updatedBooking;
}

export async function getBookingHistory(bookingId) {
  return BookingStatusHistory.find({ booking: bookingId })
    .populate('changedBy', 'name role')
    .sort({ at: 1 });
}
