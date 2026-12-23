import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import LoadingSpinner from '../../../../components/Shared/LoadingSpinner/LoadingSpinner';
import './ProtectedRoute.css';

export function ProtectedRoute({ children, allowedRoles = ['admin'] }) {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading-screen">
        <LoadingSpinner text="Verifying clinical security session..." size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect unauthenticated users: Admin portal -> /admin/login; User/Nurse -> /login
    if (allowedRoles.length === 1 && allowedRoles[0] === 'admin') {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role authorization
  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect to respective authorized view
    if (role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (role === 'nurse') {
      return <Navigate to="/nurse/overview" replace />;
    }
    return <Navigate to="/profile" replace />;
  }

  return children;
}

export default ProtectedRoute;
