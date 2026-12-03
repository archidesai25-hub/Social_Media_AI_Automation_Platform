import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

import PublicRoute from './components/PublicRoute';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

import Dashboard from './pages/Dashboard';
import AIStudio from './pages/AIStudio';
import Posts from './pages/Posts';
import CalendarPage from './pages/CalendarPage';
import SocialAccounts from './pages/SocialAccounts';
import MediaLibrary from './pages/MediaLibrary';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        element={
          <PublicRoute>
            <AuthLayout />
          </PublicRoute>
        }
      >
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected Dashboard Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ai-studio" element={<AIStudio />} />
        <Route path="/posts" element={<Posts />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/social-accounts" element={<SocialAccounts />} />
        <Route path="/analytics" element={<Navigate to="/dashboard" replace />} />
        <Route path="/media-library" element={<MediaLibrary />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Standalone Protected Admin Route (Independent Admin Layout) */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
