import { API_BASE } from '../config';

export async function findOrCreateOrganization(email) {
  try {
    const domain = extractDomainFromEmail(email);
    console.log('Looking for organization with domain:', domain);
    
    // Fetch existing organizations
    const response = await fetch(`${API_BASE}/organizations`);
    if (!response.ok) throw new Error('Failed to fetch organizations');
    
    const organizations = await response.json();
    console.log('Found organizations:', organizations);
    
    // Check if organization exists for this domain
    let organization = organizations.find(org => 
      org.settings.allowedDomains.includes(domain)
    );
    
    if (organization) {
      console.log('Found existing organization:', organization.name, organization.id);
      return organization;
    }
    
    // Create new organization with next available ID
    const nextId = Math.max(...organizations.map(o => parseInt(o.id)), 0) + 1;
    const orgName = domain.split('.')[0].charAt(0).toUpperCase() + 
                   domain.split('.')[0].slice(1).replace(/[-_]/g, ' ');
    
    organization = {
      id: nextId.toString(),
      name: orgName,
      domain,
      createdAt: new Date().toISOString(),
      isSetupComplete: false,
      settings: {
        allowedDomains: [domain],
        maxUsers: 50,
        timezone: 'UTC'
      }
    };
    
    console.log('Creating new organization:', organization);
    
    const createResponse = await fetch(`${API_BASE}/organizations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(organization)
    });
    
    if (!createResponse.ok) throw new Error('Failed to create organization');
    organization = await createResponse.json();
    
    console.log('Created organization:', organization);
    return organization;
  } catch (error) {
    console.error('Error in findOrCreateOrganization:', error);
    throw error;
  }
}

export function extractDomainFromEmail(email) {
  return email.split('@')[1]?.toLowerCase();
}

export async function findOrCreateUser(email, firstName, lastName, organizationId) {
  try {
    console.log('Looking for user:', email, 'in org:', organizationId);
    
    // Check if user exists with this email
    const response = await fetch(`${API_BASE}/users?email=${email}`);
    if (!response.ok) throw new Error('Failed to fetch users');
    
    const users = await response.json();
    console.log('Found users with email:', users);
    
    // Find user that belongs to the correct organization
    const existingUser = users.find(u => u.organizationId === organizationId);
    
    if (existingUser) {
      console.log('Found existing user for this organization:', existingUser);
      return existingUser;
    }
    
    // Check if this is the first user in the organization
    const orgUsersResponse = await fetch(`${API_BASE}/users?organizationId=${organizationId}`);
    if (!orgUsersResponse.ok) throw new Error('Failed to fetch organization users');
    
    const orgUsers = await orgUsersResponse.json();
    const isFirstUser = orgUsers.length === 0;
    
    console.log('Organization users count:', orgUsers.length, 'isFirstUser:', isFirstUser);
    
    // Get next available user ID
    const allUsersResponse = await fetch(`${API_BASE}/users`);
    const allUsers = await allUsersResponse.json();
    const nextId = Math.max(...allUsers.map(u => parseInt(u.id)), 0) + 1;
    
    // Create new user
    const newUser = {
      id: nextId.toString(),
      email,
      firstName,
      lastName,
      organizationId,
      role: isFirstUser ? 'ADMIN' : 'USER',
      jobTitle: '',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    console.log('Creating new user:', newUser);
    
    const createResponse = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });
    
    if (!createResponse.ok) throw new Error('Failed to create user');
    const createdUser = await createResponse.json();
    
    console.log('Created user:', createdUser);
    return createdUser;
  } catch (error) {
    console.error('Error in findOrCreateUser:', error);
    throw error;
  }
}

export async function updateOrganizationSetup(organizationId, setupData) {
  try {
    console.log('Updating organization setup:', organizationId, setupData);
    
    const response = await fetch(`${API_BASE}/organizations/${organizationId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...setupData,
        isSetupComplete: true
      })
    });
    
    if (!response.ok) throw new Error('Failed to update organization');
    const updatedOrg = await response.json();
    
    console.log('Updated organization:', updatedOrg);
    return updatedOrg;
  } catch (error) {
    console.error('Error updating organization setup:', error);
    throw error;
  }
}
