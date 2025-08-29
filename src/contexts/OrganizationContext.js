import React, { createContext, useContext, useState } from 'react';
import { ROLE_PERMISSIONS } from '../utils/Roles';
import { saveSession, loadSessionUser, loadSessionOrg, clearSession } from '../session';

const OrganizationContext = createContext();

export function OrganizationProvider({ children }) {
  const [currentOrganization, setCurrentOrganization] = useState(() => loadSessionOrg());
  const [currentUser, setCurrentUser] = useState(() => loadSessionUser());
  const [loading, setLoading] = useState(false);

  const hasPermission = (permission) => {
    if (!currentUser) {
      console.warn('hasPermission: No current user');
      return false;
    }
    
    const userPermissions = ROLE_PERMISSIONS[currentUser.role] || [];
    const result = userPermissions.includes(permission);
    
    console.log('Permission check:', {
      user: currentUser.email,
      role: currentUser.role,
      permission,
      userPermissions,
      result
    });
    
    return result;
  };

  const isAccountOwner = (resourceOwnerId) => {
    const result = currentUser?.id === resourceOwnerId;
    console.log('Account owner check:', {
      currentUserId: currentUser?.id,
      resourceOwnerId,
      result
    });
    return result;
  };

  const canAccessClient = (client) => {
    if (!currentUser) return false;
    return hasPermission('view_all_clients') || 
           isAccountOwner(client.accountOwnerId);
  };

  const canManageClient = (client) => {
    if (!currentUser) return false;
    return hasPermission('manage_all_clients') || 
           (hasPermission('manage_assigned_clients') && isAccountOwner(client.accountOwnerId));
  };

  const canAccessProject = (project) => {
    if (!currentUser) return false;
    return hasPermission('view_all_projects') || 
           isAccountOwner(project.ownerId);
  };

  const canManageProject = (project) => {
    if (!currentUser) return false;
    return hasPermission('manage_all_projects') || 
           (hasPermission('manage_assigned_projects') && isAccountOwner(project.ownerId));
  };

  const updateSession = (user, organization) => {
    console.log('Updating session:', { user: user.email, org: organization.name, role: user.role });
    setCurrentUser(user);
    setCurrentOrganization(organization);
    saveSession(user, organization);
  };

  const logout = () => {
    console.log('Logging out user');
    setCurrentUser(null);
    setCurrentOrganization(null);
    clearSession();
  };

  const value = {
    currentOrganization,
    setCurrentOrganization,
    currentUser,
    setCurrentUser,
    hasPermission,
    canAccessClient,
    canManageClient,
    canAccessProject,
    canManageProject,
    isAccountOwner,
    updateSession,
    logout,
    loading,
    setLoading
  };

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

export const useOrganization = () => {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
};
