const USER_KEY = 'sessionUser';
const ORG_KEY = 'sessionOrg';

export function saveSession(user, org) {
  console.log('Saving session:', { 
    userEmail: user.email, 
    userId: user.id,
    orgName: org.name, 
    orgId: org.id 
  });
  
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (org) {
    localStorage.setItem(ORG_KEY, JSON.stringify(org));
  }
}

export function loadSessionUser() {
  const stored = localStorage.getItem(USER_KEY);
  const user = stored ? JSON.parse(stored) : null;
  
  if (user) {
    console.log('Loaded session user:', { 
      email: user.email, 
      id: user.id, 
      orgId: user.organizationId,
      role: user.role 
    });
  }
  
  return user;
}

export function loadSessionOrg() {
  const stored = localStorage.getItem(ORG_KEY);
  const org = stored ? JSON.parse(stored) : null;
  
  if (org) {
    console.log('Loaded session org:', { 
      name: org.name, 
      id: org.id, 
      domain: org.domain 
    });
  }
  
  return org;
}

export function clearSession() {
  console.log('Clearing session');
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ORG_KEY);
}
