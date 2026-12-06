import mongoose from 'mongoose';
export default async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/");
  console.log('MongoDB connected');
}
