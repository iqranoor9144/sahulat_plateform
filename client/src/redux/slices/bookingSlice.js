import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { myBookingsApi, createBookingApi, statusApi } from '../../services/bookingService';
import { errMsg } from '../../utils/format';

export const fetchMine = createAsyncThunk('booking/mine', () => myBookingsApi());
export const fetchAvailable = createAsyncThunk('booking/available', () => myBookingsApi({ scope: 'available' }));
export const createBooking = createAsyncThunk('booking/create', async (d, { rejectWithValue }) => {
  try { return await createBookingApi(d); } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const changeStatus = createAsyncThunk('booking/status', async ({ id, status, note }, { rejectWithValue }) => {
  try { return await statusApi(id, status, note); } catch (e) { return rejectWithValue(errMsg(e)); }
});

const upsert = (list, b) => { const i = list.findIndex((x) => x._id === b._id); i >= 0 ? (list[i] = b) : list.unshift(b); };

const slice = createSlice({
  name: 'booking',
  initialState: { items: [], available: [], loading: false },
  reducers: {
    bookingUpdated(s, a) {
      const b = a.payload;
      s.available = s.available.filter((x) => x._id !== b._id);
      upsert(s.items, b);
    },
    jobNew(s, a) { if (!s.available.some((x) => x._id === a.payload._id)) s.available.unshift(a.payload); },
    jobTaken(s, a) { s.available = s.available.filter((x) => x._id !== a.payload._id); },
  },
  extraReducers: (b) => {
    b.addCase(fetchMine.pending, (s) => { s.loading = true; })
     .addCase(fetchMine.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
     .addCase(fetchMine.rejected, (s) => { s.loading = false; })
     .addCase(fetchAvailable.fulfilled, (s, a) => { s.available = a.payload; })
     .addCase(createBooking.fulfilled, (s, a) => { upsert(s.items, a.payload); })
     .addCase(changeStatus.fulfilled, (s, a) => { s.available = s.available.filter((x) => x._id !== a.payload._id); upsert(s.items, a.payload); });
  },
});
export const { bookingUpdated, jobNew, jobTaken } = slice.actions;
export default slice.reducer;
