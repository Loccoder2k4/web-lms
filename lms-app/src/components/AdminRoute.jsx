import React from 'react';
import ProtectedRoute from './ProtectedRoute';

const AdminRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>{children}</ProtectedRoute>
);

export default AdminRoute;
