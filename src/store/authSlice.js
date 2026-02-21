import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axiosConfig';
import { STORAGE_KEYS } from '../utils/constants';

export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ first_name, last_name, email, phone_number, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/auth/register/', { first_name, last_name, email, phone_number, password });
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, data.access);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/auth/login/', { email, password });
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, data.access);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Login failed');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.AUTH_TOKEN,
    STORAGE_KEYS.REFRESH_TOKEN,
    STORAGE_KEYS.USER_PROFILE,
  ]);
});

export const loadStoredAuth = createAsyncThunk(
  'auth/loadStoredAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (!token) return null;
      const { data } = await api.get('/api/auth/profile/');
      return { user: data, accessToken: token };
    } catch {
      return null;
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ first_name, last_name, phone_number }, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/api/auth/profile/', { first_name, last_name, phone_number });
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(data));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Profile update failed');
    }
  }
);

export const registerDevice = createAsyncThunk(
  'auth/registerDevice',
  async (push_token, { rejectWithValue }) => {
    try {
      await api.post('/api/auth/register-device/', { push_token });
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Device registration failed');
    }
  }
);

const initialState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // registerUser
    builder
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.user = payload.user;
        state.accessToken = payload.access;
        state.refreshToken = payload.refresh;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });

    // loginUser
    builder
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.user = payload.user;
        state.accessToken = payload.access;
        state.refreshToken = payload.refresh;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });

    // logoutUser
    builder.addCase(logoutUser.fulfilled, () => initialState);

    // loadStoredAuth
    builder
      .addCase(loadStoredAuth.pending, (state) => { state.loading = true; })
      .addCase(loadStoredAuth.fulfilled, (state, { payload }) => {
        state.loading = false;
        if (payload) {
          state.user = payload.user;
          state.accessToken = payload.accessToken;
          state.isAuthenticated = true;
        }
      })
      .addCase(loadStoredAuth.rejected, (state) => { state.loading = false; });

    // updateProfile
    builder
      .addCase(updateProfile.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateProfile.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload; })
      .addCase(updateProfile.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });

    // registerDevice — fire and forget, no state change needed
    builder.addCase(registerDevice.rejected, (state, { payload }) => { state.error = payload; });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
