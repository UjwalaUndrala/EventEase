import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Guard component that ensures the user is authenticated before rendering
 * its children. While the authentication state is being resolved it shows a
 * simple loading indicator. If the user is not logged in, they are sent to
 * the login page.
 */
const RequireAuth = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    // Simple loading UI – can be replaced with a spinner component.
    return <div className="flex items-center justify-center min-h-screen">Loading…</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default RequireAuth;