import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDataAccess } from '../hooks/useDataAccess';

const STATUS_OPTIONS = ["ACTIVE", "PLANNING", "REVIEW", "COMPLETED"];

export default function EditProject({ projects = [], clients = [], team = [], users = [], onSave }) {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { getFilteredClients, getFilteredUsers, getFilteredTeam } = useDataAccess();
  
  // Get filtered data
  const filteredClients = getFilteredClients(clients);
  const filteredUsers = getFilteredUsers(users);
  const filteredTeam = getFilteredTeam(team);
  
  // Combine users and team for owner selection, prioritizing users
  const allOwners = [...filteredUsers];
  filteredTeam.forEach(teamMember => {
    if (!filteredUsers.find(user => user.id === teamMember.userId)) {
      allOwners.push({
        ...teamMember,
        id: teamMember.id,
        firstName: teamMember.name?.split(' ')[0] || '',
        lastName: teamMember.name?.split(' ').slice(1).join(' ') || '',
        name: teamMember.name
      });
    }
  });
  
  const project = projects.find(p => Number(p.id) === Number(projectId));
  
  const [formState, setFormState] = useState({
    name: "",
    clientId: "",
    ownerId: "",
    status: "ACTIVE",
    progress: 0,
    budget: 0,
    due: "",
    desc: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (project) {
      setFormState({
        name: project.name || "",
        clientId: project.clientId ?? "",
        ownerId: project.ownerId ?? "",
        status: project.status || "ACTIVE",
        progress: project.progress ?? 0,
        budget: project.budget ?? 0,
        due: project.due || "",
        desc: project.desc || "",
      });
    }
  }, [project]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    let processedValue = type === 'number' ? Number(value) : value;
    
    // Auto-set progress to 100% when status is COMPLETED
    if (name === 'status' && value === 'COMPLETED') {
      setFormState(prev => ({
        ...prev,
        [name]: processedValue,
        progress: 100
      }));
    } else if (name === 'progress' && Number(value) === 100 && formState.status !== 'COMPLETED') {
      // Auto-set status to COMPLETED when progress reaches 100%
      setFormState(prev => ({
        ...prev,
        [name]: processedValue,
        status: 'COMPLETED'
      }));
    } else {
      setFormState(prev => ({
        ...prev,
        [name]: processedValue
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (onSave) {
        await onSave({
          ...project,
          ...formState,
          clientId: Number(formState.clientId),
          ownerId: formState.ownerId ? Number(formState.ownerId) : null,
          budget: Number(formState.budget),
          progress: Number(formState.progress),
          updatedAt: new Date().toISOString()
        });
      }
      navigate(`/projects/${projectId}`);
    } catch (err) {
      setError("Failed to update project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!project) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Project Not Found</h1>
          <p className="text-gray-600 mb-6">The project you're looking for doesn't exist or you don't have permission to edit it.</p>
          <button 
            onClick={() => navigate("/projects")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button 
          onClick={() => navigate(`/projects/${projectId}`)}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Project
        </button>
      </div>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Project</h1>
        
        {error && (
          <div className="mb-4 p-4 text-red-700 bg-red-100 border border-red-300 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
            <div className="grid grid-cols-6 gap-6">
              <div className="col-span-6">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Project Name *
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  value={formState.name}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Enter project name"
                />
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label htmlFor="clientId" className="block text-sm font-medium text-gray-700">
                  Client *
                </label>
                <select
                  id="clientId"
                  name="clientId"
                  required
                  value={formState.clientId}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                >
                  <option value="">Select a client</option>
                  {filteredClients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label htmlFor="ownerId" className="block text-sm font-medium text-gray-700">
                  Owner
                </label>
                <select
                  id="ownerId"
                  name="ownerId"
                  value={formState.ownerId}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                >
                  <option value="">Select an owner</option>
                  {allOwners.map((owner) => {
                    const displayName = owner.firstName && owner.lastName 
                      ? `${owner.firstName} ${owner.lastName}`
                      : owner.name || `User ${owner.id}`;
                    
                    return (
                      <option key={owner.id} value={owner.id}>
                        {displayName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formState.status}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status === 'COMPLETED' ? 'Completed' : status.charAt(0) + status.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label htmlFor="progress" className="block text-sm font-medium text-gray-700">
                  Progress (%)
                </label>
                <div className="mt-1 relative">
                  <input
                    type="number"
                    name="progress"
                    id="progress"
                    min="0"
                    max="100"
                    value={formState.progress}
                    onChange={handleChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  />
                  {formState.progress === 100 && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-green-500 text-sm">✓</span>
                    </div>
                  )}
                </div>
                {formState.progress === 100 && formState.status !== 'COMPLETED' && (
                  <p className="mt-1 text-sm text-green-600">
                    Progress complete! Status will be set to Completed.
                  </p>
                )}
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label htmlFor="budget" className="block text-sm font-medium text-gray-700">
                  Budget ($)
                </label>
                <input
                  type="number"
                  name="budget"
                  id="budget"
                  min="0"
                  value={formState.budget}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="0"
                />
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label htmlFor="due" className="block text-sm font-medium text-gray-700">
                  Due Date
                </label>
                <input
                  type="date"
                  name="due"
                  id="due"
                  value={formState.due}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                />
              </div>

              <div className="col-span-6">
                <label htmlFor="desc" className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  id="desc"
                  name="desc"
                  rows={3}
                  value={formState.desc}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Enter project description"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate(`/projects/${projectId}`)}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
