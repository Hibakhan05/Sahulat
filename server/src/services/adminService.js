import Booking from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import User from '../models/User.js';
import { httpError } from '../utils/httpError.js';

export async function getAdminStats() {
  const [
    byStatus,
    byCategory,
    byArea,
    revenueRows,
    users,
    providers,
    pendingProviders
  ] = await Promise.all([
    Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Booking.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Booking.aggregate([
      { $group: { _id: '$area', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$price' } } }
    ]),
    User.countDocuments(),
    User.countDocuments({ role: 'provider' }),
    ProviderProfile.countDocuments({ status: 'pending' })
  ]);

  return {
    bookingsByStatus: byStatus,
    bookingsByCategory: byCategory,
    bookingsByArea: byArea,
    simulatedRevenue: revenueRows[0]?.total || 0,
    totals: { users, providers, pendingProviders }
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function findAdminBookings(query) {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.area) filter.area = query.area;

  if (query.dateFrom || query.dateTo) {
    filter.scheduledAt = {};
    if (query.dateFrom) {
      filter.scheduledAt.$gte = new Date(query.dateFrom);
    }
    if (query.dateTo) {
      const end = query.dateTo.length === 10
        ? new Date(`${query.dateTo}T23:59:59.999Z`)
        : new Date(query.dateTo);
      filter.scheduledAt.$lte = end;
    }
    if (
      filter.scheduledAt.$gte &&
      filter.scheduledAt.$lte &&
      filter.scheduledAt.$gte > filter.scheduledAt.$lte
    ) {
      throw httpError(400, 'dateFrom must be before or equal to dateTo.');
    }
  }

  if (query.search) {
    const matcher = new RegExp(escapeRegex(query.search), 'i');
    const customerIds = await User.find({
      role: 'customer',
      $or: [{ name: matcher }, { email: matcher }]
    }).distinct('_id');

    filter.$or = [
      { trackingNo: matcher },
      { customer: { $in: customerIds } }
    ];
  }

  const page = query.page || 1;
  const limit = query.limit || 20;
  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('customer', 'name email')
      .populate('provider', 'name')
      .populate('service', 'name category')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Booking.countDocuments(filter)
  ]);

  return { bookings, page, limit, total };
}

export async function findAdminUsers(query) {
  const filter = {};
  if (query.role) filter.role = query.role;

  if (query.search) {
    const matcher = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: matcher }, { email: matcher }];
  }

  const page = query.page || 1;
  const limit = query.limit || 25;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role phone area profilePictureUrl walletBalance createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter)
  ]);

  return { users, page, limit, total };
}
