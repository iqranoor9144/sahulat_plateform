import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import ProviderProfile from '../models/ProviderProfile.js';
import { ok, asyncHandler } from '../utils/apiResponse.js';

export const stats = asyncHandler(async (req, res) => {
  const group = (field) => Booking.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
  const [byStatus, byCategory, byArea, revenueAgg, total, customers, providers, pendingProviders] = await Promise.all([
    group('status'), group('category'), group('area'),
    Transaction.aggregate([{ $match: { type: 'payment', status: 'success' } }, { $group: { _id: null, revenue: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Booking.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    ProviderProfile.countDocuments({ verificationStatus: 'Verified' }),
    ProviderProfile.countDocuments({ verificationStatus: 'Pending' }),
  ]);
  ok(res, { stats: { total, customers, providers, pendingProviders, revenue: revenueAgg[0]?.revenue || 0, paidBookings: revenueAgg[0]?.count || 0, byStatus, byCategory, byArea } });
});

// Search + filters: q (tracking number / service / address), status, category, area, from, to
export const bookings = asyncHandler(async (req, res) => {
  const { q, status, category, area, from, to } = req.query;
  const f = {};
  if (status) f.status = status;
  if (category) f.category = category;
  if (area) f.area = area;
  if (from || to) { f.createdAt = {}; if (from) f.createdAt.$gte = new Date(from); if (to) f.createdAt.$lte = new Date(new Date(to).getTime() + 86400000 - 1); }
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    f.$or = [{ trackingNumber: rx }, { service: rx }, { address: rx }];
  }
  const list = await Booking.find(f).sort({ createdAt: -1 }).limit(200).populate('customer', 'name').populate('provider', 'name');
  ok(res, { bookings: list });
});
