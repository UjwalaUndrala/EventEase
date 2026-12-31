import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Guard component that ensures the authenticated user has one of the allowed roles.
 * If the user does not have the required role, they are redirected to their own
 * appropriate dashboard based on their actual role.
 */
const RequireRole = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const userRole = user?.role;
  if (allowedRoles.includes(userRole)) {
    return children;
  }

  // Redirect to appropriate dashboard if role mismatch
  let redirectPath = '/dashboard';
  if (userRole === 'organizer') redirectPath = '/organizer/dashboard';
  else if (userRole === 'admin') redirectPath = '/admin/dashboard';

  return <Navigate to={redirectPath} replace />;
};

export default RequireRole;