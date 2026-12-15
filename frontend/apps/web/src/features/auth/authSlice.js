// features/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false
  },
  reducers: {
    setCredentials: (state, action) => {
      const { user, access_token, refresh_token } = action.payload;
      state.user = user;
      if (access_token) {
        state.token = access_token;
        localStorage.setItem('accessToken', access_token);
      }
      // Preserve existing refresh token when hydrating from /me
      if (refresh_token) {
        state.refreshToken = refresh_token;
        localStorage.setItem('refreshToken', refresh_token);
      }
      state.isAuthenticated = true;
    },
    tokenReceived: (state, action) => {
      const { access_token, refresh_token } = action.payload;
      if (access_token) {
        state.token = access_token;
        localStorage.setItem('accessToken', access_token);
      }
      if (refresh_token) {
        state.refreshToken = refresh_token;
        localStorage.setItem('refreshToken', refresh_token);
      }
    },
    // features/authSlice.js
// ...
  logout: (state) => {
  state.user = null;
  state.token = null;
  state.refreshToken = null;
  state.isAuthenticated = false;

  // Clear tokens from localStorage
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}
//...
  },
});

export const { logout, setCredentials, tokenReceived } = authSlice.actions;
export default authSlice.reducer;