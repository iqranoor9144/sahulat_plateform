import mongoose from 'mongoose';
const Counter = mongoose.models.Counter || mongoose.model('Counter', new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }));

// Atomic counter -> SH-2026-0001, SH-2026-0002 ...
export default async function generateTracking() {
  const year = new Date().getFullYear();
  const c = await Counter.findOneAndUpdate({ _id: `booking-${year}` }, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return `SH-${year}-${String(c.seq).padStart(4, '0')}`;
}
