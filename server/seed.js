import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "./models/User.js";
import ProviderProfile from "./models/ProviderProfile.js";

await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/");
const pw = await bcrypt.hash("Password123", 10);
const upsert = (email, data) =>
  User.findOneAndUpdate(
    { email },
    { email, password: pw, ...data },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

await upsert("admin@sahulat.pk", { name: "Sahulat Admin", role: "admin" });
await upsert("customer@sahulat.pk", {
  name: "Ayesha Khan",
  role: "customer",
  phone: "03001234567",
  walletBalance: 10000,
});
const p1 = await upsert("provider@sahulat.pk", {
  name: "Imran Electric Works",
  role: "provider",
  phone: "03111234567",
});
const p2 = await upsert("provider2@sahulat.pk", {
  name: "Dr. Sana Malik",
  role: "provider",
  phone: "03211234567",
});

await ProviderProfile.findOneAndUpdate(
  { user: p1._id },
  {
    user: p1._id,
    category: "Home Services",
    area: "Gulshan-e-Iqbal",
    skills: "AC, electrical, plumbing",
    bio: "8 years experience",
    verificationStatus: "Verified",
    verifiedAt: new Date(),
    documents: [{ name: "CNIC (sample)", url: "#" }],
  },
  { upsert: true },
);
await ProviderProfile.findOneAndUpdate(
  { user: p2._id },
  {
    user: p2._id,
    category: "Health",
    area: "DHA",
    skills: "General physician",
    bio: "MBBS, home visits",
    verificationStatus: "Pending",
    documents: [{ name: "PMDC licence (sample)", url: "#" }],
  },
  { upsert: true },
);

console.log(
  "Seeded. All passwords: Password123\n admin@sahulat.pk\n customer@sahulat.pk\n provider@sahulat.pk (verified)\n provider2@sahulat.pk (pending)",
);
await mongoose.disconnect();
