import Booking, { STATUSES } from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import generateTracking from '../utils/generateTracking.js';
import notify from '../utils/notify.js';
import { CATALOG, AREAS } from '../utils/catalog.js';
import { emitToUser, getIO } from '../config/socket.js';
import { ok, ApiError, asyncHandler } from '../utils/apiResponse.js';

const populate = (q) => q.populate('customer', 'name phone').populate('provider', 'name phone');

// Allowed moves and who may make them
const FLOW = {
  Requested: { Accepted: ['provider'], Cancelled: ['customer', 'admin'] },
  Accepted: { 'On the way': ['provider'], Cancelled: ['customer', 'provider', 'admin'] },
  'On the way': { 'In Progress': ['provider'], Cancelled: ['provider', 'admin'] },
  'In Progress': { Completed: ['provider'], Cancelled: ['admin'] },
  Completed: {},
  Cancelled: {},
};

export const catalog = (req, res) => ok(res, { catalog: CATALOG, areas: AREAS, statuses: STATUSES });

export const create = asyncHandler(async (req, res) => {
  const { category, service, area, address, notes, scheduledAt } = req.body;
  const item = CATALOG[category]?.find((s) => s.name === service);
  if (!item) throw new ApiError(400, 'Choose a service from the list');
  if (!AREAS.includes(area)) throw new ApiError(400, 'Choose a valid area');
  if (!address) throw new ApiError(400, 'Address is required');
  const when = new Date(scheduledAt);
  if (isNaN(when) || when < new Date(Date.now() - 60000)) throw new ApiError(400, 'Choose a date and time in the future');

  const booking = await Booking.create({
    trackingNumber: await generateTracking(),
    customer: req.user._id, category, service, area, address, notes,
    price: item.price, // price always comes from the server, never the client
    scheduledAt: when,
    statusHistory: [{ status: 'Requested', by: req.user._id, byRole: 'customer', note: 'Booking created' }],
  });
  const full = await populate(Booking.findById(booking._id));

  // New-job alerts: verified providers in the same category
  const profiles = await ProviderProfile.find({ category, verificationStatus: 'Verified' });
  await Promise.all(profiles.map((p) => notify(p.user, `New job ${booking.trackingNumber}: ${service} in ${area}`, { type: 'new-job', booking: booking._id })));
  profiles.forEach((p) => emitToUser(p.user, 'job:new', full));

  ok(res, { booking: full }, 201);
});

export const mine = asyncHandler(async (req, res) => {
  const u = req.user;
  let q = {};
  if (u.role === 'customer') q = { customer: u._id };
  else if (u.role === 'provider') {
    if (req.query.scope === 'available') {
      const p = await ProviderProfile.findOne({ user: u._id });
      if (!p || p.verificationStatus !== 'Verified') return ok(res, { bookings: [] });
      q = { status: 'Requested', category: p.category };
    } else q = { provider: u._id };
  }
  if (req.query.status) q.status = req.query.status;
  ok(res, { bookings: await populate(Booking.find(q).sort({ createdAt: -1 })) });
});

export const getOne = asyncHandler(async (req, res) => {
  ok(res, { booking: await populate(Booking.findById(req.booking._id)) });
});

export const history = asyncHandler(async (req, res) => ok(res, { trackingNumber: req.booking.trackingNumber, history: req.booking.statusHistory }));

export const updateStatus = asyncHandler(async (req, res) => {
  const { status: next, note } = req.body;
  const b = req.booking;
  const u = req.user;
  if (!STATUSES.includes(next)) throw new ApiError(400, 'Unknown status');

  const allowedRoles = FLOW[b.status]?.[next];
  if (!allowedRoles) throw new ApiError(400, `A booking that is "${b.status}" cannot move to "${next}"`);

  // Which role is acting on this booking?
  const actingAs = u.role === 'admin' ? 'admin' : req.isOwner ? 'customer' : (req.isAssigned || (u.role === 'provider' && next === 'Accepted')) ? 'provider' : null;
  if (!actingAs || !allowedRoles.includes(actingAs)) throw new ApiError(403, 'You cannot make this change');

  const set = { status: next };
  if (next === 'Accepted') {
    const p = await ProviderProfile.findOne({ user: u._id });
    if (!p || p.verificationStatus !== 'Verified') throw new ApiError(403, 'Only verified providers can accept jobs');
    if (p.category !== b.category) throw new ApiError(403, 'This job is outside your category');
    set.provider = u._id;
  }

  // Atomic: only succeeds if the status is still what we read (prevents two providers accepting)
  const updated = await Booking.findOneAndUpdate(
    { _id: b._id, status: b.status },
    { $set: set, $push: { statusHistory: { status: next, by: u._id, byRole: actingAs, note } } },
    { new: true }
  );
  if (!updated) throw new ApiError(409, 'This booking was just updated by someone else. Refresh and try again');

  const full = await populate(Booking.findById(updated._id));
  const msg = `${updated.trackingNumber} is now ${next}`;
  const targets = [updated.customer, updated.provider].filter(Boolean).filter((id) => String(id) !== String(u._id));
  await Promise.all(targets.map((id) => notify(id, msg, { type: 'status', booking: updated._id })));
  [updated.customer, updated.provider].filter(Boolean).forEach((id) => emitToUser(id, 'booking:update', full));
  if (next === 'Accepted') getIO()?.to('role:provider').emit('job:taken', { _id: updated._id }); // remove from other providers' alerts

  ok(res, { booking: full });
});
