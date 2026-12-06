import ProviderProfile, { CATEGORIES } from '../models/ProviderProfile.js';
import { storeFile } from '../config/cloudinary.js';
import notify from '../utils/notify.js';
import { ok, ApiError, asyncHandler } from '../utils/apiResponse.js';

export const apply = asyncHandler(async (req, res) => {
  const { category, area, skills, bio } = req.body;
  if (!CATEGORIES.includes(category)) throw new ApiError(400, 'Choose a valid category');
  if (!area) throw new ApiError(400, 'Area is required');
  if (!req.files?.length) throw new ApiError(400, 'Upload at least one document (CNIC, certificate or licence)');

  const existing = await ProviderProfile.findOne({ user: req.user._id });
  if (existing && existing.verificationStatus === 'Verified') throw new ApiError(400, 'You are already verified');

  const docs = await Promise.all(req.files.map(storeFile));
  const data = { category, area, skills, bio, documents: docs, verificationStatus: 'Pending', rejectionReason: undefined };
  const profile = existing
    ? await ProviderProfile.findByIdAndUpdate(existing._id, { ...data, $unset: { rejectionReason: 1 } }, { new: true })
    : await ProviderProfile.create({ user: req.user._id, ...data });
  ok(res, { profile }, 201);
});

export const myProfile = asyncHandler(async (req, res) => {
  ok(res, { profile: await ProviderProfile.findOne({ user: req.user._id }) });
});

// Admin: list applications, filter by status
export const list = asyncHandler(async (req, res) => {
  const q = {};
  if (req.query.status) q.verificationStatus = req.query.status;
  const profiles = await ProviderProfile.find(q).populate('user', 'name email phone').sort({ createdAt: -1 });
  ok(res, { profiles });
});

export const review = asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  if (!['Verified', 'Rejected'].includes(status)) throw new ApiError(400, 'Status must be Verified or Rejected');
  if (status === 'Rejected' && !reason) throw new ApiError(400, 'Add a reason so the provider can fix the application');
  const profile = await ProviderProfile.findByIdAndUpdate(
    req.params.id,
    { verificationStatus: status, rejectionReason: status === 'Rejected' ? reason : undefined, verifiedAt: status === 'Verified' ? new Date() : undefined },
    { new: true }
  ).populate('user', 'name email');
  if (!profile) throw new ApiError(404, 'Application not found');
  await notify(profile.user._id, status === 'Verified' ? 'Your provider account is verified. You can now accept jobs.' : `Your application was rejected: ${reason}`, { type: 'verification' });
  ok(res, { profile });
});

// Public-ish: verified badge info for a customer looking at a provider
export const publicProfile = asyncHandler(async (req, res) => {
  const p = await ProviderProfile.findOne({ user: req.params.userId }).populate('user', 'name');
  if (!p) throw new ApiError(404, 'Provider not found');
  ok(res, { provider: { name: p.user.name, category: p.category, area: p.area, verified: p.verificationStatus === 'Verified' } });
});
