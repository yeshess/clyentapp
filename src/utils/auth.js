import { API_BASE } from '../config';

export async function findOrCreateOrganization(email) {
  try {
    const domain = extractDomainFromEmail(email);
    console.log('Looking for organization with domain:', domain);
    
    // Fetch existing organizations by domain (Vercel/Supabase)
    const response = await fetch(`${API_BASE}/organizations?domain=${encodeURIComponent(domain)}`);
    if (!response.ok) throw new Error('Failed to fetch organizations');
    
    const organizations = await response.json();
    console.log('Found organizations:', organizations);
    
    // Check if organization exists for this domain
    let organization = Array.isArray(organizations) && organizations.length > 0
      ? organizations[0]
      : null;
    
    if (organization) {
      console.log('Found existing organization:', organization.name, organization.id);
      return organization;
    }
    
    const orgName = domain.split('.')[0].charAt(0).toUpperCase() + 
                   domain.split('.')[0].slice(1).replace(/[-_]/g, ' ');
    
    organization = {
      name: orgName,
      domain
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
    
    // Check if user exists with this email in this organization
    const response = await fetch(`${API_BASE}/users?email=${encodeURIComponent(email)}&organizationId=${encodeURIComponent(organizationId)}`);
    if (!response.ok) throw new Error('Failed to fetch users');
    
    const users = await response.json();
    console.log('Found users with email:', users);
    
    const existingUser = Array.isArray(users) && users.length > 0 ? users[0] : null;
    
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
    
    // Create new user
    const newUser = {
      email,
      firstName,
      lastName,
      organizationId,
      role: isFirstUser ? 'ADMIN' : 'USER',
      jobTitle: '',
      isActive: true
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
