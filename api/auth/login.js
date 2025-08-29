import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabase = createClient(
  process.env.SUPABASE_URL,
  // Prefer service role key so we can access password_hash with RLS enabled. Never expose this to client.
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

function formatUser(row) {
  return {
    id: row.id?.toString?.() ?? String(row.id),
    email: row.email,
    firstName: row.first_name || row.firstName || '',
    lastName: row.last_name || row.lastName || '',
    organizationId: row.organization_id || row.organizationId,
    role: row.role || 'USER',
    jobTitle: row.job_title || row.jobTitle || '',
    isActive: row.is_active ?? row.isActive ?? true,
    createdAt: row.created_at || row.createdAt
  };
}

function formatOrg(row) {
  if (!row) return null;
  return {
    id: row.id?.toString?.() ?? String(row.id),
    name: row.name,
    domain: row.domain,
    createdAt: row.created_at || row.createdAt,
    isSetupComplete: !!(row.is_setup_complete ?? row.isSetupComplete ?? false),
    settings: row.settings || { allowedDomains: row.domain ? [row.domain] : [] }
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST', 'OPTIONS']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data: userRow, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('Supabase error:', error);
      return res.status(400).json({ error: error.message });
    }
    if (!userRow) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const passwordHash = userRow.password_hash || userRow.passwordHash;
    if (!passwordHash) {
      return res.status(400).json({ error: 'Password not set for this account' });
    }

    const ok = await bcrypt.compare(password, passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Fetch organization
    let organization = null;
    if (userRow.organization_id) {
      const { data: orgRow } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', userRow.organization_id)
        .maybeSingle();
      organization = formatOrg(orgRow);
    }

    return res.status(200).json({ user: formatUser(userRow), organization });
  } catch (e) {
    console.error('Login error:', e);
    return res.status(500).json({ error: 'Internal server error' });
  }
}


