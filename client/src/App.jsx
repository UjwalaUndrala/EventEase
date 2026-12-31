
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ExploreEventsPage from './pages/public/ExploreEventsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import EventDetailsPage from './pages/public/EventDetailsPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyRegistrationsPage from './pages/student/MyRegistrationsPage';
import SavedEventsPage from './pages/student/SavedEventsPage';
import EventCalendarPage from './pages/student/EventCalendarPage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import SettingsPage from './pages/student/SettingsPage';
import ApplyOrganizer from './pages/student/ApplyOrganizer';

// Organizer Page
import OrganizerDashboard from './pages/organizer/OrganizerDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import OrganizerApplicationsPage from './pages/admin/OrganizerApplicationsPage';
import EventApprovalsPage from './pages/admin/EventApprovalsPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';

// Auth Guards
import RequireAuth from './components/auth/RequireAuth';
import RequireRole from './components/auth/RequireRole';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/explore" element={<ExploreEventsPage />} />
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      

      {/* Student Routes */}
      <Route path="/dashboard" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <StudentDashboard />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/dashboard/explore" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <ExploreEventsPage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/dashboard/registrations" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <MyRegistrationsPage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/dashboard/saved" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <SavedEventsPage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/dashboard/calendar" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <EventCalendarPage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/dashboard/profile" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <StudentProfilePage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/dashboard/settings" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <SettingsPage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/dashboard/organizer/apply" element={
        <RequireAuth>
          <RequireRole allowedRoles={['student']}>
            <ApplyOrganizer />
          </RequireRole>
        </RequireAuth>
      } />

      {/* Organizer Route */}
      <Route path="/organizer/dashboard" element={
        <RequireAuth>
          <RequireRole allowedRoles={['organizer']}>
            <OrganizerDashboard />
          </RequireRole>
        </RequireAuth>
      } />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={
        <RequireAuth>
          <RequireRole allowedRoles={['admin']}>
            <AdminDashboard />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/admin/dashboard/applications" element={
        <RequireAuth>
          <RequireRole allowedRoles={['admin']}>
            <OrganizerApplicationsPage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/admin/dashboard/approvals" element={
        <RequireAuth>
          <RequireRole allowedRoles={['admin']}>
            <EventApprovalsPage />
          </RequireRole>
        </RequireAuth>
      } />

      <Route path="/admin/dashboard/users" element={
        <RequireAuth>
          <RequireRole allowedRoles={['admin']}>
            <ManageUsersPage />
          </RequireRole>
        </RequireAuth>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
