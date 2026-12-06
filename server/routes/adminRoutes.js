import { Router } from 'express';
import { stats, bookings } from '../controllers/adminController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { allowRoles } from '../middlewares/roleMiddleware.js';
const r = Router();
r.use(protect, allowRoles('admin'));
r.get('/stats', stats);
r.get('/bookings', bookings);
export default r;
