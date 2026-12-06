import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
const r = Router();
r.post('/register', register);
r.post('/login', login);
r.get('/me', protect, me);
export default r;
