import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axiosConfig';

export const createEmergencyAlert = createAsyncThunk(
  'alert/create',
  async ({ alert_type, priority_level, description, latitude, longitude, accuracy }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/alerts/create/', {
        alert_type, priority_level, description, latitude, longitude, accuracy,
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to send alert. Please try again.');
    }
  }
);

export const fetchAlertStatus = createAsyncThunk(
  'alert/fetchStatus',
  async (alert_id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/api/alerts/${alert_id}/status/`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch alert status');
    }
  }
);

export const fetchAlertHistory = createAsyncThunk(
  'alert/fetchHistory',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/api/alerts/history/');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch history');
    }
  }
);

export const cancelAlert = createAsyncThunk(
  'alert/cancel',
  async (alert_id, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/api/alerts/${alert_id}/cancel/`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to cancel alert');
    }
  }
);

const initialState = {
  currentAlert: null,
  alertHistory: [],
  alertStatus: null,
  submitting: false,
  loading: false,
  error: null,
};

const alertSlice = createSlice({
  name: 'alert',
  initialState,
  reducers: {
    clearCurrentAlert: (state) => {
      state.currentAlert = null;
      state.alertStatus = null;
    },
    clearAlertError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // createEmergencyAlert
    builder
      .addCase(createEmergencyAlert.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(createEmergencyAlert.fulfilled, (state, { payload }) => {
        state.submitting = false;
        state.currentAlert = payload;
      })
      .addCase(createEmergencyAlert.rejected, (state, { payload }) => {
        state.submitting = false;
        state.error = payload;
      });

    // fetchAlertStatus
    builder
      .addCase(fetchAlertStatus.pending, (state) => { state.loading = true; })
      .addCase(fetchAlertStatus.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.alertStatus = payload;
      })
      .addCase(fetchAlertStatus.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      });

    // fetchAlertHistory
    builder
      .addCase(fetchAlertHistory.pending, (state) => { state.loading = true; })
      .addCase(fetchAlertHistory.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.alertHistory = payload;
      })
      .addCase(fetchAlertHistory.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      });

    // cancelAlert
    builder
      .addCase(cancelAlert.fulfilled, (state, { payload }) => {
        state.currentAlert = payload;
        state.alertStatus = payload;
      })
      .addCase(cancelAlert.rejected, (state, { payload }) => {
        state.error = payload;
      });
  },
});

export const { clearCurrentAlert, clearAlertError } = alertSlice.actions;
export default alertSlice.reducer;
