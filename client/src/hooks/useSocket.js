import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { connectSocket, disconnectSocket } from '../services/socketService';
import { pushNotification, fetchNotifications } from '../redux/slices/notificationSlice';
import { bookingUpdated, jobNew, jobTaken } from '../redux/slices/bookingSlice';
import { setBalance } from '../redux/slices/authSlice';

// One authenticated socket per logged-in session; pushes live events into Redux
export default function useSocket(token) {
  const dispatch = useDispatch();
  useEffect(() => {
    if (!token) return;
    dispatch(fetchNotifications());
    const s = connectSocket(token);
    s.on('notification', (n) => dispatch(pushNotification(n)));
    s.on('booking:update', (b) => dispatch(bookingUpdated(b)));
    s.on('job:new', (b) => dispatch(jobNew(b)));
    s.on('job:taken', (b) => dispatch(jobTaken(b)));
    s.on('wallet:update', (w) => dispatch(setBalance(w.balance)));
    return () => disconnectSocket();
  }, [token, dispatch]);
}
