import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import booking from './slices/bookingSlice';
import notification from './slices/notificationSlice';
import wallet from './slices/walletSlice';
export default configureStore({ reducer: { auth, booking, notification, wallet } });
