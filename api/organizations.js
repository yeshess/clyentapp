import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  const { method, query } = req;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    switch (method) {
      case 'GET': {
        // Optional filters: domain
        let orgsQuery = supabase.from('organizations').select('*');
        if (query.domain) {
          orgsQuery = orgsQuery.eq('domain', query.domain);
        }

        const { data: orgs, error } = await orgsQuery.order('created_at', { ascending: false });
        if (error) {
          console.error('Supabase error:', error);
          return res.status(400).json({ error: error.message });
        }

        const formatted = (orgs || []).map((o) => ({
          id: o.id?.toString?.() ?? String(o.id),
          name: o.name,
          domain: o.domain,
          createdAt: o.created_at,
          isSetupComplete: !!o.is_setup_complete,
          settings: o.settings || { allowedDomains: o.domain ? [o.domain] : [] }
        }));

        return res.status(200).json(formatted);
      }

      case 'POST': {
        const payload = req.body || {};
        // Insert minimal set of columns to avoid schema mismatches.
        // Assume database has defaults for created_at and optional settings/is_setup_complete.
        const insertData = {
          name: payload.name,
          domain: payload.domain
        };

        let newOrg = null;
        let createError = null;
        // First attempt: rely on DB defaults
        {
          const { data, error } = await supabase
            .from('organizations')
            .insert([insertData])
            .select()
            .single();
          newOrg = data; createError = error;
        }
        // If DB requires explicit id, retry with UUID id
        if (createError && /null value in column "id"/i.test(createError.message || '')) {
          const withUuid = { id: crypto.randomUUID(), ...insertData };
          const { data, error } = await supabase
            .from('organizations')
            .insert([withUuid])
            .select()
            .single();
          newOrg = data; createError = error;
        }

        if (createError) {
          console.error('Create organization error:', createError);
          return res.status(400).json({ error: createError.message });
        }

        const formatted = {
          id: (newOrg.id?.toString?.()) ?? String(newOrg.id),
          name: newOrg.name,
          domain: newOrg.domain,
          createdAt: newOrg.created_at || new Date().toISOString(),
          isSetupComplete: !!(newOrg.is_setup_complete ?? newOrg.isSetupComplete ?? false),
          settings: newOrg.settings || { allowedDomains: newOrg.domain ? [newOrg.domain] : [] }
        };

        return res.status(201).json(formatted);
      }

      case 'PUT':
      case 'PATCH': {
        const { id } = query;
        if (!id) {
          return res.status(400).json({ error: 'Organization ID is required' });
        }

        const updateData = {};
        if (req.body.name !== undefined) updateData.name = req.body.name;
        if (req.body.domain !== undefined) updateData.domain = req.body.domain;
        if (req.body.isSetupComplete !== undefined) updateData.is_setup_complete = !!req.body.isSetupComplete;
        if (req.body.settings !== undefined) updateData.settings = req.body.settings;

        const { data: updated, error: updateError } = await supabase
          .from('organizations')
          .update(updateData)
          .eq('id', parseInt(id))
          .select()
          .single();

        if (updateError) {
          console.error('Update organization error:', updateError);
          return res.status(400).json({ error: updateError.message });
        }

        const formatted = {
          id: updated.id.toString(),
          name: updated.name,
          domain: updated.domain,
          createdAt: updated.created_at,
          isSetupComplete: !!updated.is_setup_complete,
          settings: updated.settings || { allowedDomains: updated.domain ? [updated.domain] : [] }
        };

        return res.status(200).json(formatted);
      }

      default: {
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
        return res.status(405).json({ error: `Method ${method} Not Allowed` });
      }
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}


