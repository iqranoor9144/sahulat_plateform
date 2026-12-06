import mongoose from 'mongoose';
const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    type: { type: String, enum: ['topup', 'payment'], required: true },
    amount: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    idempotencyKey: { type: String, required: true },
    balanceAfter: Number,
    reference: String,
  },
  { timestamps: true }
);
// Same user + same key can only ever create one transaction (stops double charge on retry)
schema.index({ user: 1, idempotencyKey: 1 }, { unique: true });
export default mongoose.model('Transaction', schema);
