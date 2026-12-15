// services/apiSlice.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../auth/authSlice';
import { getApiBase } from '../../utils/apiBase';

const baseQuery = fetchBaseQuery({
  baseUrl: getApiBase(),
  credentials: 'include', // This sends cookies automatically
  prepareHeaders: (headers, { getState }) => {
    // Get token from auth state if available
    const token = getState()?.auth?.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  }
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // Avoid infinite loop if refresh itself 401s
  const isRefreshCall =
    typeof args === 'object' && args?.url && String(args.url).includes('/auth/refresh');

  if (result?.error?.status === 401 && !isRefreshCall) {
    const state = api.getState();
    const refreshToken =
      state?.auth?.refreshToken || localStorage.getItem('refreshToken');

    if (!refreshToken || refreshToken === 'null' || refreshToken === 'undefined') {
      api.dispatch(logout());
      return result;
    }

    const refreshResult = await baseQuery(
      {
        url: '/auth/refresh',
        method: 'POST',
        body: { refresh_token: refreshToken },
      },
      api,
      extraOptions
    );

    if (refreshResult?.data?.access_token) {
      api.dispatch({ type: 'auth/tokenReceived', payload: refreshResult.data });
      if (refreshResult.data.user) {
        api.dispatch({
          type: 'auth/setCredentials',
          payload: refreshResult.data,
        });
      }
      result = await baseQuery(args, api, extraOptions);
    } else {
      api.dispatch(logout());
    }
  }
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['User', 'Issue', 'Auth', 'Admin', 'Analytics', 'Notification'],
  endpoints: () => ({})
});