import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loginApi, registerApi } from '../../services/authService';
import { errMsg } from '../../utils/format';

const saved = () => { try { return JSON.parse(localStorage.getItem('sahulat_user')); } catch { return null; } };
const persist = ({ token, user }) => { localStorage.setItem('sahulat_token', token); localStorage.setItem('sahulat_user', JSON.stringify(user)); };

export const login = createAsyncThunk('auth/login', async (d, { rejectWithValue }) => {
  try { const r = await loginApi(d); persist(r); return r; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const register = createAsyncThunk('auth/register', async (d, { rejectWithValue }) => {
  try { const r = await registerApi(d); persist(r); return r; } catch (e) { return rejectWithValue(errMsg(e)); }
});

const slice = createSlice({
  name: 'auth',
  initialState: { user: saved(), token: localStorage.getItem('sahulat_token'), loading: false, error: null },
  reducers: {
    logout(s) { s.user = null; s.token = null; localStorage.removeItem('sahulat_token'); localStorage.removeItem('sahulat_user'); },
    setBalance(s, a) { if (s.user) { s.user.walletBalance = a.payload; localStorage.setItem('sahulat_user', JSON.stringify(s.user)); } },
    clearError(s) { s.error = null; },
  },
  extraReducers: (b) => {
    [login, register].forEach((t) =>
      b.addCase(t.pending, (s) => { s.loading = true; s.error = null; })
       .addCase(t.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; })
       .addCase(t.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
    );
  },
});
export const { logout, setBalance, clearError } = slice.actions;
export default slice.reducer;
