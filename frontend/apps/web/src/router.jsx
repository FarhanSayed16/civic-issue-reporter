// src/router.js
import React from 'react';
import { createBrowserRouter, createRoutesFromElements, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import {
  HomePage,
  LoginPage,
  SignupPage,
  ProfilePage,
  LandingPage,
} from './pages';
import { NotFound } from './components';
import { IssueDetailsPanel } from './components/IssueDetailsPanel';
import AllIssuesAdminPage from './pages/AllIssuesAdminPage';
import HelpSettingsPage from './pages/HelpSettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import UserDashboardPage from './pages/UserDashboardPage';

export default createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Public marketing home */}
      <Route path="/" element={<LandingPage />} />

      {/* Public auth */}
      <Route
        path="/login"
        element={
          <AuthLayout authentication={false}>
            <LoginPage />
          </AuthLayout>
        }
      />
      <Route
        path="/signup"
        element={
          <AuthLayout authentication={false}>
            <SignupPage />
          </AuthLayout>
        }
      />

      {/* Authenticated app shell (no landing; pathless layout) */}
      <Route element={<MainLayout />}>
        <Route
          path="/home"
          element={
            <AuthLayout authentication={true} roles={['admin']}>
              <HomePage />
            </AuthLayout>
          }
        />
        <Route
          path="/issues"
          element={
            <AuthLayout authentication={true} roles={['admin']}>
              <AllIssuesAdminPage />
            </AuthLayout>
          }
        />
        <Route
          path="/help-settings"
          element={
            <AuthLayout authentication={true} roles={['admin']}>
              <HelpSettingsPage />
            </AuthLayout>
          }
        />
        <Route
          path="/admin"
          element={
            <AuthLayout authentication={true} roles={['admin']}>
              <AdminDashboardPage />
            </AuthLayout>
          }
        />
        <Route
          path="/my-issues"
          element={
            <AuthLayout authentication={true} roles={['admin']}>
              <UserDashboardPage />
            </AuthLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <AuthLayout authentication={true}>
              <ProfilePage />
            </AuthLayout>
          }
        />
        <Route
          path="/issueDetailsPanel/:id"
          element={
            <AuthLayout authentication={true}>
              <IssueDetailsPanel />
            </AuthLayout>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </>
  )
);
