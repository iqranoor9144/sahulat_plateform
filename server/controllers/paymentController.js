import mongoose from 'mongoose';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Transaction from '../models/Transaction.js';
import notify from '../utils/notify.js';
import { emitToUser } from '../config/socket.js';
import { ok, ApiError, asyncHandler } from '../utils/apiResponse.js';

const keyFrom = (req) => {
  const k = req.headers['idempotency-key'];
  if (!k || k.length < 8) throw new ApiError(400, 'Idempotency-Key header is required');
  return k;
};

export const wallet = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).populate('booking', 'trackingNumber');
  ok(res, { balance: req.user.walletBalance, transactions });
});

// Simulated top-up (no real money)
export const topup = asyncHandler(async (req, res) => {
  const key = keyFrom(req);
  const amount = Number(req.body.amount);
  if (!Number.isInteger(amount) || amount < 100 || amount > 50000) throw new ApiError(400, 'Top-up must be a whole number between 100 and 50,000');

  const existing = await Transaction.findOne({ user: req.user._id, idempotencyKey: key });
  if (existing) return ok(res, { transaction: existing, balance: req.user.walletBalance, replayed: true });

  let tx;
  try { tx = await Transaction.create({ user: req.user._id, type: 'topup', amount, idempotencyKey: key }); }
  catch (e) { if (e.code === 11000) { const t = await Transaction.findOne({ user: req.user._id, idempotencyKey: key }); return ok(res, { transaction: t, replayed: true }); } throw e; }

  const user = await User.findByIdAndUpdate(req.user._id, { $inc: { walletBalance: amount } }, { new: true });
  tx.status = 'success'; tx.balanceAfter = user.walletBalance; tx.reference = `TOP-${tx._id.toString().slice(-8).toUpperCase()}`;
  await tx.save();
  ok(res, { transaction: tx, balance: user.walletBalance }, 201);
});

// Pay for a booking from the wallet. Retrying with the same Idempotency-Key never charges twice.
export const pay = asyncHandler(async (req, res) => {
  const key = keyFrom(req);
  const { bookingId } = req.body;
  if (!mongoose.isValidObjectId(bookingId)) throw new ApiError(400, 'Invalid booking');

  // Replay: same key -> return the original result
  const existing = await Transaction.findOne({ user: req.user._id, idempotencyKey: key });
  if (existing) {
    const fresh = await User.findById(req.user._id);
    return ok(res, { transaction: existing, balance: fresh.walletBalance, replayed: true });
  }

  const booking = await Booking.findById(bookingId);
  if (!booking || String(booking.customer) !== String(req.user._id)) throw new ApiError(404, 'Booking not found');
  if (booking.status === 'Cancelled') throw new ApiError(400, 'A cancelled booking cannot be paid');
  if (booking.paymentStatus === 'Paid') throw new ApiError(409, 'This booking is already paid');

  // 1) Reserve the key first. The unique index makes concurrent retries collide here.
  let tx;
  try {
    tx = await Transaction.create({ user: req.user._id, booking: booking._id, type: 'payment', amount: booking.price, idempotencyKey: key });
  } catch (e) {
    if (e.code === 11000) { const t = await Transaction.findOne({ user: req.user._id, idempotencyKey: key }); return ok(res, { transaction: t, replayed: true }); }
    throw e;
  }

  // 2) Mark booking paid only if still unpaid (stops a second key from double-paying)
  const claimed = await Booking.findOneAndUpdate({ _id: booking._id, paymentStatus: 'Unpaid', status: { $ne: 'Cancelled' } }, { paymentStatus: 'Paid', paidAt: new Date() });
  if (!claimed) { tx.status = 'failed'; tx.reference = 'ALREADY_PAID'; await tx.save(); throw new ApiError(409, 'This booking is already paid'); }

  // 3) Deduct atomically, only when the balance is enough
  const user = await User.findOneAndUpdate({ _id: req.user._id, walletBalance: { $gte: booking.price } }, { $inc: { walletBalance: -booking.price } }, { new: true });
  if (!user) {
    await Booking.updateOne({ _id: booking._id }, { paymentStatus: 'Unpaid', $unset: { paidAt: 1 } });
    tx.status = 'failed'; tx.reference = 'INSUFFICIENT_FUNDS'; await tx.save();
    throw new ApiError(402, 'Not enough wallet balance. Top up and try again');
  }

  tx.status = 'success'; tx.balanceAfter = user.walletBalance; tx.reference = `PAY-${tx._id.toString().slice(-8).toUpperCase()}`;
  await tx.save();

  if (booking.provider) await notify(booking.provider, `${booking.trackingNumber} has been paid`, { type: 'payment', booking: booking._id });
  emitToUser(req.user._id, 'wallet:update', { balance: user.walletBalance });
  ok(res, { transaction: tx, balance: user.walletBalance }, 201);
});

export const receipt = asyncHandler(async (req, res) => {
  const b = await Booking.findById(req.params.bookingId).populate('customer', 'name email phone').populate('provider', 'name');
  if (!b) throw new ApiError(404, 'Booking not found');
  const u = req.user;
  const allowed = u.role === 'admin' || String(b.customer._id) === String(u._id) || (b.provider && String(b.provider._id) === String(u._id));
  if (!allowed) throw new ApiError(403, 'This receipt does not belong to you');
  const tx = await Transaction.findOne({ booking: b._id, type: 'payment', status: 'success' });
  if (!tx) throw new ApiError(404, 'This booking has not been paid yet');
  ok(res, { receipt: { trackingNumber: b.trackingNumber, service: b.service, category: b.category, area: b.area, address: b.address, scheduledAt: b.scheduledAt, status: b.status, customer: b.customer, provider: b.provider, amount: tx.amount, reference: tx.reference, paidAt: b.paidAt } });
});
