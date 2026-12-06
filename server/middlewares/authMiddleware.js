import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/apiResponse.js';

export const protect = asyncHandler(async (req, res, next) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) throw new ApiError(401, 'Login required');
  let decoded;
  try { decoded = jwt.verify(h.slice(7), process.env.JWT_SECRET); }
  catch { throw new ApiError(401, 'Session expired. Please log in again'); }
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'Account not found');
  req.user = user;
  next();
});
