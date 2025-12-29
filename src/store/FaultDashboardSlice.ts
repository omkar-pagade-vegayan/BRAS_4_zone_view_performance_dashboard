// src/store/dashboardSlice.ts

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { FAULT_DASHBOARD_API } from '../components/axiosData/apis';
import axiosClient from '../components/axiosData/axiosClient';


//
// 1️⃣ Types – exact backend payload + extra meta fields
//

export interface MetricItem {
  label: string;      // e.g. "BRAS Node", "BGP", "Broadband Subscriber"
  code: string;       // same as label for now
  count: number;      // numeric value
  priority?: string;  // "P0" | "P1" | "P2" ... (not present for subscribers)
}

export interface FlagSummaryItem {
  flag: string;   // "P0", "P1_Low(1-10)", ...
  count: string;  // "NA", "34", "66", ...
}

export type SeverityFilter = 'All' | 'Critical';

// ✅ Backend jo directly bhej raha hai:
export interface DashboardApiPayload {
  brasMetrics: MetricItem[];
  routerStats: MetricItem[];
  subscriberMetrics: MetricItem[];
  flagSummary: FlagSummaryItem[];
}

// ✅ Frontend state ke liye thoda extra info bhi rakh lete hain
export interface DashboardResponse extends DashboardApiPayload {
  circle: string;           // jis circle par filter kar ke call kiya
  severity: SeverityFilter; // All / Critical
}

//
// 2️⃣ Slice state
//

interface DashboardState {
  data: DashboardResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  data: null,
  loading: false,
  error: null,
};

//
// 3️⃣ Thunk – fetch dashboard data by circle + severity
//

export const fetchDashboardData = createAsyncThunk<
  DashboardResponse,
  { circle: string; severity: SeverityFilter },
  { rejectValue: string }
>(
  'dashboard/fetchDashboardData',
  async ({ circle, severity }, { rejectWithValue }) => {
    try {
      const encodedCircle = encodeURIComponent(circle);
      const url = `${FAULT_DASHBOARD_API}/${encodedCircle}?severity=${severity}`;
      console.log('Dashboard API URL:', url);

      // backend payload shape:
      // {
      //   brasMetrics: MetricItem[],
      //   routerStats: MetricItem[],
      //   subscriberMetrics: MetricItem[],
      //   flagSummary: FlagSummaryItem[]
      // }
      const response = await axiosClient.get<DashboardApiPayload>(url);
      console.log('Dashboard API raw response:', response.data);

      const merged: DashboardResponse = {
        circle,
        severity,
        brasMetrics: response.data.brasMetrics ?? [],
        routerStats: response.data.routerStats ?? [],
        subscriberMetrics: response.data.subscriberMetrics ?? [],
        flagSummary: response.data.flagSummary ?? [],
      };

      console.log('Dashboard normalized response:', merged);
      return merged;
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        'Unknown error while fetching dashboard data';
      return rejectWithValue(message);
    }
  }
);

//
// 4️⃣ Slice
//

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    // manual reset agar circle change pe purana data clear karna ho
    resetDashboard(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchDashboardData.fulfilled,
        (state, action: PayloadAction<DashboardResponse>) => {
          state.loading = false;
          state.data = action.payload;
        }
      )
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Failed to load dashboard';
      });
  },
});

export const { resetDashboard } = dashboardSlice.actions;
export default dashboardSlice.reducer;
