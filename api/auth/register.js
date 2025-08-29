import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

function toTitleCase(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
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
    const { email, password, firstName = '', lastName = '', organizationDomain } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const hash = await bcrypt.hash(password, 10);

    // Optionally create/fetch organization by domain
    let organizationId = null;
    if (organizationDomain) {
      const { data: existing } = await supabase
        .from('organizations')
        .select('*')
        .eq('domain', organizationDomain)
        .maybeSingle();
      if (existing) {
        organizationId = existing.id;
      } else {
        let newOrg = null; let orgErr = null;
        {
          const { data, error } = await supabase
            .from('organizations')
            .insert([{ name: toTitleCase(organizationDomain.split('.')[0]), domain: organizationDomain }])
            .select()
            .single();
          newOrg = data; orgErr = error;
        }
        if (orgErr && /null value in column "id"/i.test(orgErr.message || '')) {
          const withUuid = { id: crypto.randomUUID(), name: toTitleCase(organizationDomain.split('.')[0]), domain: organizationDomain };
          const { data, error } = await supabase
            .from('organizations')
            .insert([withUuid])
            .select()
            .single();
          newOrg = data; orgErr = error;
        }
        if (orgErr) {
          console.error('Create organization error:', orgErr);
          return res.status(400).json({ error: orgErr.message });
        }
        organizationId = newOrg.id;
      }
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const { data: newUser, error } = await supabase
      .from('users')
      .insert([{ email, first_name: firstName, last_name: lastName, organization_id: organizationId, role: 'USER', is_active: true, password_hash: hash }])
      .select()
      .single();

    if (error) {
      console.error('Register user error:', error);
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({ id: newUser.id, email: newUser.email });
  } catch (e) {
    console.error('Register error:', e);
    return res.status(500).json({ error: 'Internal server error' });
  }
}


