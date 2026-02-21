import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import alertReducer from './alertSlice';
import locationReducer from './locationSlice';
import config from '../utils/config';
import { mockAuth, mockAlert, mockLocation } from '../utils/mockData';

const preloadedState = config.USE_MOCK
  ? { auth: mockAuth, alert: mockAlert, location: mockLocation }
  : undefined;

const store = configureStore({
  reducer: {
    auth: authReducer,
    alert: alertReducer,
    location: locationReducer,
  },
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
