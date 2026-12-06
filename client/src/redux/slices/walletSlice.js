import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { walletApi, topupApi, payApi } from '../../services/bookingService';
import { setBalance } from './authSlice';
import { errMsg } from '../../utils/format';

export const fetchWallet = createAsyncThunk('wallet/fetch', async (_, { dispatch }) => {
  const d = await walletApi(); dispatch(setBalance(d.balance)); return d;
});
export const topUp = createAsyncThunk('wallet/topup', async ({ amount, key }, { dispatch, rejectWithValue }) => {
  try { const d = await topupApi(amount, key); dispatch(setBalance(d.balance)); return d; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const payBooking = createAsyncThunk('wallet/pay', async ({ bookingId, key }, { dispatch, rejectWithValue }) => {
  try { const d = await payApi(bookingId, key); dispatch(setBalance(d.balance)); return { ...d, bookingId }; } catch (e) { return rejectWithValue(errMsg(e)); }
});

const slice = createSlice({
  name: 'wallet',
  initialState: { transactions: [] },
  extraReducers: (b) => {
    b.addCase(fetchWallet.fulfilled, (s, a) => { s.transactions = a.payload.transactions; });
  },
});
export default slice.reducer;
