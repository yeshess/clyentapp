import { useOrganization } from '../contexts/OrganizationContext';
import { PERMISSIONS } from '../utils/Roles';

export function useDataAccess() {
  const {
    currentOrganization,
    currentUser,
    hasPermission,
    canAccessClient,
    canAccessProject
  } = useOrganization();

  const getFilteredClients = (clients) => {
    if (!currentOrganization || !currentUser) {
      console.warn('getFilteredClients: Missing org or user');
      return [];
    }
    
    // Filter by organization first
    const orgClients = clients.filter(client => 
      client.organizationId === currentOrganization.id
    );
    
    console.log('Filtering clients:', {
      totalClients: clients.length,
      orgClients: orgClients.length,
      orgId: currentOrganization.id,
      userRole: currentUser.role,
      hasViewAllPermission: hasPermission(PERMISSIONS.VIEW_ALL_CLIENTS)
    });
    
    // If admin, return all org clients
    if (hasPermission(PERMISSIONS.VIEW_ALL_CLIENTS)) {
      console.log('Admin access: returning all org clients');
      return orgClients;
    }
    
    // If user, return only assigned clients
    const assignedClients = orgClients.filter(client => 
      String(client.accountOwnerId) === String(currentUser.id)
    );
    
    console.log('User access: returning assigned clients:', assignedClients.length);
    return assignedClients;
  };

  const getFilteredProjects = (projects, clients = []) => {
    if (!currentOrganization || !currentUser) {
      console.warn('getFilteredProjects: Missing org or user');
      return [];
    }
    
    // Filter by organization first
    const orgProjects = projects.filter(project => 
      project.organizationId === currentOrganization.id
    );
    
    console.log('Filtering projects:', {
      totalProjects: projects.length,
      orgProjects: orgProjects.length,
      orgId: currentOrganization.id,
      userRole: currentUser.role,
      hasViewAllPermission: hasPermission(PERMISSIONS.VIEW_ALL_PROJECTS)
    });
    
    // If admin, return all org projects
    if (hasPermission(PERMISSIONS.VIEW_ALL_PROJECTS)) {
      console.log('Admin access: returning all org projects');
      return orgProjects;
    }
    
    // If user, return only assigned projects or projects for assigned clients
    const accessibleClients = getFilteredClients(clients);
    const accessibleClientIds = accessibleClients.map(c => String(c.id));
    
    const assignedProjects = orgProjects.filter(project => 
      String(project.ownerId) === String(currentUser.id) ||
      accessibleClientIds.includes(String(project.clientId))
    );
    
    console.log('User access: returning assigned projects:', assignedProjects.length);
    return assignedProjects;
  };

  const getFilteredUsers = (users) => {
    if (!currentOrganization) return [];
    const filtered = users.filter(user => user.organizationId === currentOrganization.id);
    console.log('Filtered users:', filtered.length, 'for org:', currentOrganization.id);
    return filtered;
  };

  const getFilteredActivities = (activities) => {
    if (!currentOrganization) return [];
    const filtered = activities.filter(activity => activity.organizationId === currentOrganization.id);
    console.log('Filtered activities:', filtered.length, 'for org:', currentOrganization.id);
    return filtered;
  };

  const getFilteredTeam = (team) => {
    if (!currentOrganization) return [];
    const filtered = team.filter(member => member.organizationId === currentOrganization.id);
    console.log('Filtered team:', filtered.length, 'for org:', currentOrganization.id);
    return filtered;
  };

  const getFilteredDocuments = (documents, clientIds = []) => {
    if (!currentOrganization) return [];
    
    // If admin, return all documents for the organization
    if (hasPermission(PERMISSIONS.VIEW_ALL_CLIENTS)) {
      return documents.filter(doc => 
        clientIds.length === 0 || clientIds.includes(doc.clientId)
      );
    }
    
    // If user, return only documents for accessible clients
    const accessibleClients = getFilteredClients([]);
    const accessibleClientIds = accessibleClients.map(c => c.id);
    
    return documents.filter(doc => 
      accessibleClientIds.includes(doc.clientId)
    );
  };

  const getFilteredNotes = (notes, clientIds = []) => {
    if (!currentOrganization) return [];
    
    // If admin, return all notes for the organization
    if (hasPermission(PERMISSIONS.VIEW_ALL_CLIENTS)) {
      return notes.filter(note => 
        clientIds.length === 0 || clientIds.includes(note.clientId)
      );
    }
    
    // If user, return only notes for accessible clients
    const accessibleClients = getFilteredClients([]);
    const accessibleClientIds = accessibleClients.map(c => c.id);
    
    return notes.filter(note => 
      accessibleClientIds.includes(note.clientId)
    );
  };

  return {
    getFilteredClients,
    getFilteredProjects,
    getFilteredUsers,
    getFilteredActivities,
    getFilteredTeam,
    getFilteredDocuments,
    getFilteredNotes,
    canAccessClient,
    canAccessProject,
    hasPermission
  };
}
