import bcrypt from "bcryptjs";
import User from "../models/User.js";
import ProviderProfile from "../models/ProviderProfile.js";
import generateToken from "../utils/generateToken.js";
import { ok, ApiError, asyncHandler } from "../utils/apiResponse.js";

const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  walletBalance: u.walletBalance,
});

export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    phone,
    role = "customer",
    inviteCode,
  } = req.body;
  if (!name || !email || !password)
    throw new ApiError(400, "Name, email and password are required");
  if (password.length < 6)
    throw new ApiError(400, "Password must be at least 6 characters");
  if (!["customer", "provider", "admin"].includes(role))
    throw new ApiError(400, "Invalid role");
  if (
    role === "admin" &&
    (!inviteCode || inviteCode !== process.env.ADMIN_INVITE_CODE)
  )
    throw new ApiError(403, "Invalid admin invite code");
  if (await User.findOne({ email: email.toLowerCase() }))
    throw new ApiError(409, "An account with this email already exists");

  const user = await User.create({
    name,
    email,
    phone,
    role,
    password: await bcrypt.hash(password, 10),
    walletBalance: role === "customer" ? 5000 : 0, // simulated starter balance
  });
  ok(res, { token: generateToken(user._id), user: publicUser(user) }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({
    email: (email || "").toLowerCase(),
  }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password)))
    throw new ApiError(401, "Incorrect email or password");
  ok(res, { token: generateToken(user._id), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  const profile =
    req.user.role === "provider"
      ? await ProviderProfile.findOne({ user: req.user._id })
      : null;
  ok(res, { user: publicUser(req.user), profile });
});
