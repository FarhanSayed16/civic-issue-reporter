// src/features/api/analytics.api.js
import { apiSlice } from "./apiSlice";
import { isDemoMode, getMockAnalytics } from "@/utils/demoMode";
import { getApiBase } from "@/utils/apiBase";

export const analyticsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAnalyticsStats: builder.query({
      queryFn: async (arg, api) => {
        // Check for demo mode
        if (isDemoMode()) {
          const mockData = await getMockAnalytics();
          return { data: mockData };
        }
        // Get token from store
        const state = api.getState();
        const token = state?.auth?.token;
        
        // Make authenticated request
        const response = await fetch(`${getApiBase()}/analytics/stats`, {
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            return { error: { status: 401, data: 'Unauthorized' } };
          }
          throw new Error('Failed to fetch analytics');
        }
        return { data: await response.json() };
      },
      providesTags: ['Analytics'],
    }),

    getAnalyticsHeatmap: builder.query({
      query: ({ status, category } = {}) => {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        if (category) params.set('category', category);
        const query = params.toString();
        return `/analytics/heatmap${query ? `?${query}` : ''}`;
      },
      providesTags: ['Analytics'],
    }),
  }),
});

export const {
  useGetAnalyticsStatsQuery,
  useGetAnalyticsHeatmapQuery,
} = analyticsApi;