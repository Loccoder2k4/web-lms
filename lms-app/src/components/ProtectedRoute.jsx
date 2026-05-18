import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  getDefaultRouteForUser,
  getRoleName,
  isAuthenticated,
  getStoredUser,
} from '../lib/auth';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const currentUser = getStoredUser();

  if (!currentUser || !isAuthenticated()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(getRoleName(currentUser))
  ) {
    return (
      <Navigate
        to={getDefaultRouteForUser(currentUser)}
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
};

export default ProtectedRoute;
