import Notification from '../models/Notification.js';
import { emitToUser } from '../config/socket.js';

// Stores a notification in MongoDB and pushes it live over Socket.IO
export default async function notify(userId, message, { type = 'info', booking } = {}) {
  const n = await Notification.create({ user: userId, message, type, booking });
  emitToUser(userId, 'notification', n);
  return n;
}
