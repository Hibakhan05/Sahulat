import Booking from '../models/Booking.js';
import BookingStatusHistory from '../models/BookingStatusHistory.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import {
  changeBookingStatus,
  createBooking,
  getBookingForUser,
  getBookingHistory,
  listBookings
} from '../services/bookingService.js';
import { payForBooking } from '../services/paymentService.js';

export const list = asyncHandler(async (req, res) => {
  const result = await listBookings(req.user, {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20
  });

  res.status(200).json({ success: true, data: result });
});

export const create = asyncHandler(async (req, res) => {
  const booking = await createBooking({
    customer: req.user,
    serviceId: req.body.serviceId,
    area: req.body.area,
    address: req.body.address,
    scheduledAt: new Date(req.body.scheduledAt),
    notes: req.body.notes
  });

  res.status(201).json({
    success: true,
    message: 'Booking requested.',
    data: { booking }
  });
});

export const getOne = asyncHandler(async (req, res) => {
  const booking = await getBookingForUser(req.params.id, req.user);
  await booking.populate([
    { path: 'service', select: 'name category basePrice' },
    { path: 'provider', select: 'name area' }
  ]);

  res.status(200).json({ success: true, data: { booking } });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const booking = await changeBookingStatus({
    bookingId: req.params.id,
    user: req.user,
    status: req.body.status,
    reason: req.body.reason
  });
  await booking.populate([
    { path: 'service', select: 'name category' },
    { path: 'provider', select: 'name' }
  ]);

  res.status(200).json({ success: true, data: { booking } });
});

export const history = asyncHandler(async (req, res) => {
  await getBookingForUser(req.params.id, req.user);
  const historyRows = await getBookingHistory(req.params.id);
  res.status(200).json({ success: true, data: { history: historyRows } });
});

export const receipt = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw httpError(404, 'Booking not found.');
  }
  if (
    req.user.role !== 'admin' &&
    !booking.customer.equals(req.user._id)
  ) {
    throw httpError(403, 'You cannot access this receipt.');
  }

  await booking.populate([
    { path: 'service', select: 'name category' },
    { path: 'provider', select: 'name' }
  ]);
  const [payment, historyRows] = await Promise.all([
    WalletTransaction.findOne({
      user: booking.customer,
      booking: booking._id,
      type: 'debit',
      status: 'success'
    }).sort({ createdAt: -1 }),
    BookingStatusHistory.find({ booking: booking._id }).sort({ at: 1 })
  ]);

  res.status(200).json({
    success: true,
    data: {
      trackingNo: booking.trackingNo,
      service: booking.service?.name || null,
      provider: booking.provider?.name || null,
      amount: booking.price,
      paymentRef: booking.paymentRef,
      paidAt: payment?.createdAt || null,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      history: historyRows
    }
  });
});

export const pay = asyncHandler(async (req, res) => {
  const result = await payForBooking({
    bookingId: req.params.id,
    customerId: req.user._id,
    idempotencyKey: req.get('Idempotency-Key')
  });

  res.status(result.replayed ? 200 : 201).json({
    success: true,
    data: result.data
  });
});
