import React from 'react';
import { Navigate } from 'react-router-dom';
import { useOrganization } from '../contexts/OrganizationContext';

export default function ProtectedRoute({ 
  children, 
  requiredPermission, 
  fallbackPath = "/unauthorized",
  requireSetup = true 
}) {
  const { currentUser, currentOrganization, hasPermission, loading } = useOrganization();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl font-semibold">Loading...</div>
      </div>
    );
  }
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Check if organization setup is required and incomplete
  if (requireSetup && currentOrganization && !currentOrganization.isSetupComplete) {
    return <Navigate to="/welcome-setup" replace />;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
