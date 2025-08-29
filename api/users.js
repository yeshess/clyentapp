import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  const { method, query } = req;
  
  // Add CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    switch (method) {
      case 'GET':
        // Handle query parameters for filtering
        let usersQuery = supabase.from('users').select('*');
        
        if (query.email) {
          usersQuery = usersQuery.eq('email', query.email);
        }
        
        if (query.organizationId) {
          usersQuery = usersQuery.eq('organization_id', query.organizationId);
        }
        
        const { data: users, error } = await usersQuery;
        
        if (error) {
          console.error('Supabase error:', error);
          return res.status(400).json({ error: error.message });
        }
        
        return res.status(200).json(users);
        
      case 'POST':
        const newUserData = {
          email: req.body.email,
          first_name: req.body.firstName,
          last_name: req.body.lastName,
          organization_id: req.body.organizationId,
          role: req.body.role || 'USER',
          job_title: req.body.jobTitle || '',
          is_active: req.body.isActive !== false,
          created_at: new Date().toISOString()
        };
        
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert([newUserData])
          .select()
          .single();
          
        if (createError) {
          console.error('Create user error:', createError);
          return res.status(400).json({ error: createError.message });
        }
        
        // Convert back to frontend format
        const formattedUser = {
          id: newUser.id.toString(),
          email: newUser.email,
          firstName: newUser.first_name,
          lastName: newUser.last_name,
          organizationId: newUser.organization_id,
          role: newUser.role,
          jobTitle: newUser.job_title,
          isActive: newUser.is_active,
          createdAt: newUser.created_at
        };
        
        return res.status(201).json(formattedUser);
        
      case 'PUT':
      case 'PATCH':
        const { id } = query;
        if (!id) {
          return res.status(400).json({ error: 'User ID is required' });
        }
        
        const updateData = {};
        if (req.body.firstName) updateData.first_name = req.body.firstName;
        if (req.body.lastName) updateData.last_name = req.body.lastName;
        if (req.body.jobTitle !== undefined) updateData.job_title = req.body.jobTitle;
        if (req.body.role) updateData.role = req.body.role;
        if (req.body.isActive !== undefined) updateData.is_active = req.body.isActive;
        
        const { data: updatedUser, error: updateError } = await supabase
          .from('users')
          .update(updateData)
          .eq('id', parseInt(id))
          .select()
          .single();
          
        if (updateError) {
          console.error('Update user error:', updateError);
          return res.status(400).json({ error: updateError.message });
        }
        
        // Convert back to frontend format
        const formattedUpdatedUser = {
          id: updatedUser.id.toString(),
          email: updatedUser.email,
          firstName: updatedUser.first_name,
          lastName: updatedUser.last_name,
          organizationId: updatedUser.organization_id,
          role: updatedUser.role,
          jobTitle: updatedUser.job_title,
          isActive: updatedUser.is_active,
          createdAt: updatedUser.created_at
        };
        
        return res.status(200).json(formattedUpdatedUser);
        
      case 'DELETE':
        const { id: deleteId } = query;
        if (!deleteId) {
          return res.status(400).json({ error: 'User ID is required' });
        }
        
        const { error: deleteError } = await supabase
          .from('users')
          .delete()
          .eq('id', parseInt(deleteId));
          
        if (deleteError) {
          console.error('Delete user error:', deleteError);
          return res.status(400).json({ error: deleteError.message });
        }
        
        return res.status(204).end();
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
        return res.status(405).json({ error: `Method ${method} Not Allowed` });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
