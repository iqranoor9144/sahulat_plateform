import mongoose from 'mongoose';
export const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

// Each history entry is append-only. The schema blocks edits to existing entries.
const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    byRole: String,
    note: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    trackingNumber: { type: String, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    category: { type: String, required: true },
    service: { type: String, required: true },
    area: { type: String, required: true },
    address: { type: String, required: true },
    notes: String,
    price: { type: Number, required: true, min: 0 },
    scheduledAt: { type: Date, required: true },
    status: { type: String, enum: STATUSES, default: 'Requested', index: true },
    statusHistory: [historySchema],
    paymentStatus: { type: String, enum: ['Unpaid', 'Paid'], default: 'Unpaid' },
    paidAt: Date,
  },
  { timestamps: true }
);

// History is append-only: the API only ever uses $push, and any update that tries to
// overwrite or pull from statusHistory is rejected here.
bookingSchema.pre(['updateOne', 'findOneAndUpdate', 'updateMany'], function (next) {
  const u = this.getUpdate() || {};
  const touches = (o) => o && Object.keys(o).some((k) => k.startsWith('statusHistory'));
  if (touches(u.$set) || touches(u.$unset) || u.$pull?.statusHistory || u.$pop?.statusHistory || u.statusHistory) {
    return next(new Error('Status history cannot be edited'));
  }
  next();
});
bookingSchema.pre('save', function (next) {
  if (!this.isNew && this.isModified('statusHistory')) return next(new Error('Status history cannot be edited'));
  next();
});

export default mongoose.model('Booking', bookingSchema);
