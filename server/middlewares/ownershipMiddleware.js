import Booking from '../models/Booking.js';
import { ApiError, asyncHandler } from '../utils/apiResponse.js';

// Loads the booking and makes sure this user may see it:
// customer = owner, provider = assigned provider, admin = anyone.
// Verified providers may also read a Requested job (to accept it).
export const loadBooking = (param = 'id') =>
  asyncHandler(async (req, res, next) => {
    const booking = await Booking.findById(req.params[param]);
    if (!booking) throw new ApiError(404, 'Booking not found');
    const u = req.user;
    const isOwner = String(booking.customer) === String(u._id);
    const isAssigned = booking.provider && String(booking.provider) === String(u._id);
    const providerCanSee = u.role === 'provider' && booking.status === 'Requested';
    if (!(u.role === 'admin' || isOwner || isAssigned || providerCanSee)) throw new ApiError(403, 'This booking does not belong to you');
    req.booking = booking;
    req.isOwner = isOwner;
    req.isAssigned = Boolean(isAssigned);
    next();
  });
