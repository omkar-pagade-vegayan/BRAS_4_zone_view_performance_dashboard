import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';
import themeReducer from './themeSlice'
import faultDashboardReducer from './FaultDashboardSlice'

export const store = configureStore({
  reducer: {
    user: userReducer,
    theme: themeReducer,
    faultDashboard:faultDashboardReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
