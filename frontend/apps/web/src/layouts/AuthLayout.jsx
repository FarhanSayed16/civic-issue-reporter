// src/layouts/AuthLayout.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '../features/api/user.api';
import { setCredentials, logout } from '../features/auth/authSlice';
import { Navigate, useLocation } from 'react-router-dom';
import Loader from '../components/Loader';
import { dashboardPath } from '../utils/dashboardPath';

export default function AuthLayout({ children, authentication = true, roles = [] }) {
  const dispatch = useDispatch();
  const { isAuthenticated, token, user } = useSelector((s) => s.auth);
  const { data, isLoading, error } = useGetMeQuery(undefined, {
    skip: !token,
    refetchOnMountOrArgChange: true,
  });

  const location = useLocation();

  useEffect(() => {
    if (data) {
      dispatch(setCredentials({ user: data, access_token: token }));
    }
  }, [data, dispatch, token]);

  if (authentication) {
    if (isLoading) {
      return <Loader fullScreen />;
    }
    if (error || !data) {
      dispatch(logout());
      return (
        <Navigate
          to="/login"
          state={{ from: location.pathname }}
          replace
        />
      );
    }

    if (roles.length > 0 && !roles.includes(data.role)) {
      return <Navigate to={dashboardPath(data)} replace />;
    }

    return <>{children}</>;
  }

  // Public pages (login/signup): redirect if already authenticated
  if (!authentication && !isLoading && isAuthenticated) {
    const from = location.state?.from;
    const safeFrom =
      from && from !== '/login' && from !== '/signup' ? from : dashboardPath(data || user);
    return <Navigate to={safeFrom} replace />;
  }

  return <>{children}</>;
}
