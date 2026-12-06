import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNotifications = createAsyncThunk('notif/fetch', () => api.get('/notifications').then((r) => r.data));
export const markRead = createAsyncThunk('notif/read', (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data));
export const markAllRead = createAsyncThunk('notif/readAll', () => api.patch('/notifications/read-all').then((r) => r.data));

const slice = createSlice({
  name: 'notification',
  initialState: { items: [], unreadCount: 0, toast: null },
  reducers: {
    pushNotification(s, a) { s.items.unshift(a.payload); s.unreadCount += 1; s.toast = a.payload.message; },
    clearToast(s) { s.toast = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.fulfilled, (s, a) => { s.items = a.payload.notifications; s.unreadCount = a.payload.unreadCount; })
     .addCase(markRead.fulfilled, (s, a) => { const i = s.items.findIndex((n) => n._id === a.payload.notification._id); if (i >= 0) s.items[i].isRead = true; s.unreadCount = a.payload.unreadCount; })
     .addCase(markAllRead.fulfilled, (s) => { s.items.forEach((n) => (n.isRead = true)); s.unreadCount = 0; });
  },
});
export const { pushNotification, clearToast } = slice.actions;
export default slice.reducer;
