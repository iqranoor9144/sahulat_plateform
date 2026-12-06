import mongoose from 'mongoose';
export const CATEGORIES = ['Home Services', 'Health', 'Bills', 'Tutoring'];
const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    category: { type: String, enum: CATEGORIES, required: true },
    skills: { type: String, trim: true },
    area: { type: String, required: true, trim: true },
    bio: { type: String, trim: true },
    documents: [{ _id: false, name: String, url: String }],
    verificationStatus: { type: String, enum: ['Pending', 'Verified', 'Rejected'], default: 'Pending' },
    rejectionReason: String,
    verifiedAt: Date,
  },
  { timestamps: true }
);
export default mongoose.model('ProviderProfile', schema);
