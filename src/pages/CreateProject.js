import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDataAccess } from '../hooks/useDataAccess';
import { useOrganization } from '../contexts/OrganizationContext';

const initialState = {
  name: "",
  clientId: "",
  status: "PLANNING",
  progress: 0,
  budget: "",
  due: "",
  ownerId: "",
  desc: ""
};

export default function CreateProject({ clients = [], team = [], users = [], onCreate }) {
  const [form, setForm] = useState(initialState);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { getFilteredClients, getFilteredUsers, getFilteredTeam } = useDataAccess();
  const { currentOrganization } = useOrganization();

  // Get filtered data
  const filteredClients = getFilteredClients(clients);
  const filteredUsers = getFilteredUsers(users);
  const filteredTeam = getFilteredTeam(team);

  // Combine users and team for owner selection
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

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === "progress" || name === "budget" ? Number(value) : value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.clientId || !form.ownerId) {
      setError("Name, Client, and Owner are required.");
      return;
    }
    setSaving(true);
    setError("");

    try {
      // Construct the new project object
      const newProject = {
        ...form,
        id: Date.now().toString(),
        progress: Number(form.progress) || 0,
        budget: Number(form.budget) || 0,
        clientId: Number(form.clientId),
        ownerId: Number(form.ownerId),
        organizationId: currentOrganization.id,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };

      // Persist the project via onCreate
      await onCreate(newProject);
      
      // Go to projects page
      navigate("/projects");
    } catch (e) {
      setError("Could not create project. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button 
          onClick={() => navigate("/projects")}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Projects
        </button>
      </div>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Project</h1>
        
        {error && (
          <div className="mb-4 p-4 text-red-700 bg-red-100 border border-red-300 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">Project Information</h3>
                <p className="mt-1 text-sm text-gray-500">Basic information about the new project.</p>
              </div>
              <div className="mt-5 md:col-span-2 md:mt-0">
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
                      value={form.name}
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
                      value={form.clientId}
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
                      Project Owner *
                    </label>
                    <select
                      id="ownerId"
                      name="ownerId"
                      required
                      value={form.ownerId}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                      <option value="">Select project owner</option>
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
                      value={form.status}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                      <option value="PLANNING">Planning</option>
                      <option value="ACTIVE">Active</option>
                      <option value="REVIEW">Review</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>

                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="progress" className="block text-sm font-medium text-gray-700">
                      Progress (%)
                    </label>
                    <input
                      type="number"
                      name="progress"
                      id="progress"
                      min="0"
                      max="100"
                      value={form.progress}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    />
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
                      value={form.budget}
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
                      value={form.due}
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
                      value={form.desc}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="Enter project description"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate("/projects")}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
