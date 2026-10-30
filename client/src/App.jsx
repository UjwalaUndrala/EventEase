import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ExploreEventsPage from './pages/public/ExploreEventsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Student Dashboard Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyRegistrationsPage from './pages/student/MyRegistrationsPage';
import SavedEventsPage from './pages/student/SavedEventsPage';
import EventCalendarPage from './pages/student/EventCalendarPage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import SettingsPage from './pages/student/SettingsPage';

function App() {
  return (
    <Routes>
      {/* Public Discovery Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/explore" element={<ExploreEventsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Student Dashboard Routes */}
      <Route path="/dashboard" element={<StudentDashboard />} />
      <Route path="/dashboard/explore" element={<ExploreEventsPage />} />
      <Route path="/dashboard/registrations" element={<MyRegistrationsPage />} />
      <Route path="/dashboard/saved" element={<SavedEventsPage />} />
      <Route path="/dashboard/calendar" element={<EventCalendarPage />} />
      <Route path="/dashboard/profile" element={<StudentProfilePage />} />
      <Route path="/dashboard/settings" element={<SettingsPage />} />

      {/* Fallback Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
