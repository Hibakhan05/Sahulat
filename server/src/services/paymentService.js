import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { httpError } from '../utils/httpError.js';

async function storedResult(transaction, replayed) {
  const booking = transaction.booking
    ? await Booking.findById(transaction.booking).select(
        'trackingNo paymentStatus paymentRef'
      )
    : null;

  return {
    replayed,
    data: {
      transaction: {
        id: transaction._id.toString(),
        status: transaction.status,
        amount: transaction.amount,
        balanceAfter: transaction.balanceAfter
      },
      booking: booking
        ? {
            id: booking._id.toString(),
            trackingNo: booking.trackingNo,
            paymentStatus: booking.paymentStatus,
            paymentRef: booking.paymentRef
          }
        : null
    }
  };
}

export async function payForBooking({
  bookingId,
  customerId,
  idempotencyKey
}) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw httpError(404, 'Booking not found.');
  }
  if (!booking.customer.equals(customerId)) {
    throw httpError(403, 'You cannot pay for this booking.');
  }

  const existing = await WalletTransaction.findOne({
    user: customerId,
    idempotencyKey
  });
  if (existing) {
    return storedResult(existing, true);
  }
  if (booking.status === 'Cancelled' || booking.paymentStatus === 'paid') {
    throw httpError(409, 'This booking cannot be paid.');
  }

  let transaction;
  try {
    transaction = await WalletTransaction.create({
      user: customerId,
      booking: booking._id,
      amount: booking.price,
      type: 'debit',
      status: 'pending',
      idempotencyKey
    });
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const duplicate = await WalletTransaction.findOne({
      user: customerId,
      idempotencyKey
    });
    if (!duplicate) {
      throw httpError(409, 'Payment request is already being processed.');
    }
    return storedResult(duplicate, true);
  }

  const paymentRef = randomUUID();
  const session = await mongoose.startSession();
  let outcome;

  try {
    await session.withTransaction(async () => {
      const updatedUser = await User.findOneAndUpdate(
        { _id: customerId, walletBalance: { $gte: booking.price } },
        { $inc: { walletBalance: -booking.price } },
        { new: true, session }
      );

      if (!updatedUser) {
        await WalletTransaction.updateOne(
          { _id: transaction._id, status: 'pending' },
          { $set: { status: 'failed' } },
          { session }
        );
        outcome = { insufficientBalance: true };
        return;
      }

      const paidBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          customer: customerId,
          paymentStatus: 'unpaid',
          status: { $ne: 'Cancelled' }
        },
        { $set: { paymentStatus: 'paid', paymentRef } },
        { new: true, runValidators: true, session }
      );

      if (!paidBooking) {
        throw httpError(409, 'This booking was already paid or cancelled.');
      }

      const paidTransaction = await WalletTransaction.findOneAndUpdate(
        { _id: transaction._id, status: 'pending' },
        {
          $set: {
            status: 'success',
            balanceAfter: updatedUser.walletBalance
          }
        },
        { new: true, session, runValidators: true }
      );

      if (!paidTransaction) {
        throw new Error('Pending wallet transaction could not be finalized.');
      }

      outcome = { transaction: paidTransaction, booking: paidBooking };
    });
  } catch (error) {
    // The transaction rollback restores the deducted balance if any later write fails.
    await WalletTransaction.updateOne(
      { _id: transaction._id, status: 'pending' },
      { $set: { status: 'failed' } }
    );
    throw error;
  } finally {
    await session.endSession();
  }

  if (outcome?.insufficientBalance) {
    throw httpError(402, 'Insufficient wallet balance.');
  }
  if (!outcome?.transaction || !outcome?.booking) {
    throw new Error('Payment could not be completed.');
  }

  return storedResult(outcome.transaction, false);
}
