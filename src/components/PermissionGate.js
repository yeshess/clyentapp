import React from 'react';
import { useOrganization } from '../contexts/OrganizationContext';

export default function PermissionGate({ 
  permission, 
  children, 
  fallback = null,
  requireOwnership = false,
  resourceOwnerId = null,
  role = null 
}) {
  const { hasPermission, currentUser } = useOrganization();

  let canAccess = false;

  if (role) {
    canAccess = currentUser?.role === role;
  } else if (permission) {
    canAccess = hasPermission(permission);
  }

  if (requireOwnership && resourceOwnerId) {
    canAccess = canAccess || currentUser?.id === resourceOwnerId;
  }

  return canAccess ? children : fallback;
}
