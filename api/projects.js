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
        let projectsQuery = supabase.from('projects').select('*');
        
        if (query.organizationId) {
          projectsQuery = projectsQuery.eq('organization_id', query.organizationId);
        }
        
        if (query.clientId) {
          projectsQuery = projectsQuery.eq('client_id', parseInt(query.clientId));
        }
        
        if (query.ownerId) {
          projectsQuery = projectsQuery.eq('owner_id', parseInt(query.ownerId));
        }
        
        if (query.status) {
          projectsQuery = projectsQuery.eq('status', query.status);
        }
        
        const { data: projects, error } = await projectsQuery.order('created_at', { ascending: false });
        
        if (error) {
          console.error('Supabase error:', error);
          return res.status(400).json({ error: error.message });
        }
        
        // Convert to frontend format
        const formattedProjects = projects.map(project => ({
          id: project.id.toString(),
          organizationId: project.organization_id,
          clientId: project.client_id,
          name: project.name,
          status: project.status,
          progress: project.progress,
          budget: project.budget,
          due: project.due_date,
          ownerId: project.owner_id,
          desc: project.description,
          createdAt: project.created_at,
          updatedAt: project.updated_at
        }));
        
        return res.status(200).json(formattedProjects);
        
      case 'POST':
        const newProjectData = {
          organization_id: req.body.organizationId,
          client_id: parseInt(req.body.clientId),
          name: req.body.name,
          status: req.body.status || 'PLANNING',
          progress: parseInt(req.body.progress) || 0,
          budget: parseInt(req.body.budget) || 0,
          due_date: req.body.due || null,
          owner_id: req.body.ownerId ? parseInt(req.body.ownerId) : null,
          description: req.body.desc || '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        const { data: newProject, error: createError } = await supabase
          .from('projects')
          .insert([newProjectData])
          .select()
          .single();
          
        if (createError) {
          console.error('Create project error:', createError);
          return res.status(400).json({ error: createError.message });
        }
        
        // Convert back to frontend format
        const formattedProject = {
          id: newProject.id.toString(),
          organizationId: newProject.organization_id,
          clientId: newProject.client_id,
          name: newProject.name,
          status: newProject.status,
          progress: newProject.progress,
          budget: newProject.budget,
          due: newProject.due_date,
          ownerId: newProject.owner_id,
          desc: newProject.description,
          createdAt: newProject.created_at,
          updatedAt: newProject.updated_at
        };
        
        return res.status(201).json(formattedProject);
        
      case 'PUT':
      case 'PATCH':
        const { id } = query;
        if (!id) {
          return res.status(400).json({ error: 'Project ID is required' });
        }
        
        const updateData = {
          updated_at: new Date().toISOString()
        };
        
        if (req.body.name) updateData.name = req.body.name;
        if (req.body.status) updateData.status = req.body.status;
        if (req.body.progress !== undefined) updateData.progress = parseInt(req.body.progress);
        if (req.body.budget !== undefined) updateData.budget = parseInt(req.body.budget);
        if (req.body.due !== undefined) updateData.due_date = req.body.due || null;
        if (req.body.ownerId !== undefined) updateData.owner_id = req.body.ownerId ? parseInt(req.body.ownerId) : null;
        if (req.body.clientId !== undefined) updateData.client_id = parseInt(req.body.clientId);
        if (req.body.desc !== undefined) updateData.description = req.body.desc;
        
        const { data: updatedProject, error: updateError } = await supabase
          .from('projects')
          .update(updateData)
          .eq('id', parseInt(id))
          .select()
          .single();
          
        if (updateError) {
          console.error('Update project error:', updateError);
          return res.status(400).json({ error: updateError.message });
        }
        
        // Convert back to frontend format
        const formattedUpdatedProject = {
          id: updatedProject.id.toString(),
          organizationId: updatedProject.organization_id,
          clientId: updatedProject.client_id,
          name: updatedProject.name,
          status: updatedProject.status,
          progress: updatedProject.progress,
          budget: updatedProject.budget,
          due: updatedProject.due_date,
          ownerId: updatedProject.owner_id,
          desc: updatedProject.description,
          createdAt: updatedProject.created_at,
          updatedAt: updatedProject.updated_at
        };
        
        return res.status(200).json(formattedUpdatedProject);
        
      case 'DELETE':
        const { id: deleteId } = query;
        if (!deleteId) {
          return res.status(400).json({ error: 'Project ID is required' });
        }
        
        const { error: deleteError } = await supabase
          .from('projects')
          .delete()
          .eq('id', parseInt(deleteId));
          
        if (deleteError) {
          console.error('Delete project error:', deleteError);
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
