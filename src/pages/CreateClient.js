import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDataAccess } from '../hooks/useDataAccess';
import { useOrganization } from '../contexts/OrganizationContext';

export default function CreateClient({ users = [], team = [], onCreate }) {
  const navigate = useNavigate();
  const { getFilteredUsers, getFilteredTeam } = useDataAccess();
  const { currentOrganization } = useOrganization();
  
  // Get filtered data
  const filteredUsers = getFilteredUsers(users);
  const filteredTeam = getFilteredTeam(team);
  
  // Combine users and team for account owner selection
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

  const [formState, setFormState] = useState({
    name: "",
    active: true,
    email: "",
    phone: "",
    primaryContact: "",
    address: "",
    accountOwnerId: "",
    budget: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormState(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const newClient = {
        ...formState,
        id: Date.now().toString(), // Generate unique ID
        organizationId: currentOrganization.id,
        accountOwnerId: formState.accountOwnerId ? Number(formState.accountOwnerId) : null,
        createdAt: new Date().toISOString()
      };

      if (onCreate) {
        await onCreate(newClient);
      }
      
      navigate("/clients");
    } catch (err) {
      setError("Failed to create client. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <button 
          onClick={() => navigate("/clients")}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Clients
        </button>
      </div>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Client</h1>
        
        {error && (
          <div className="mb-4 p-4 text-red-700 bg-red-100 border border-red-300 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">Client Information</h3>
                <p className="mt-1 text-sm text-gray-500">Basic information about the new client.</p>
              </div>
              <div className="mt-5 md:col-span-2 md:mt-0">
                <div className="grid grid-cols-6 gap-6">
                  <div className="col-span-6">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      value={formState.name}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="Enter company name"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-4">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      value={formState.email}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="contact@company.com"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-2">
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      id="phone"
                      value={formState.phone}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="(555) 123-4567"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="primaryContact" className="block text-sm font-medium text-gray-700">
                      Primary Contact
                    </label>
                    <input
                      type="text"
                      name="primaryContact"
                      id="primaryContact"
                      value={formState.primaryContact}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="accountOwnerId" className="block text-sm font-medium text-gray-700">
                      Account Owner
                    </label>
                    <select
                      id="accountOwnerId"
                      name="accountOwnerId"
                      value={formState.accountOwnerId}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                      <option value="">Select an account owner</option>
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

                  <div className="col-span-6">
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                      Address
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      value={formState.address}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      placeholder="123 Business St, City, State 12345"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="budget" className="block text-sm font-medium text-gray-700">
                      Initial Budget ($)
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

                  <div className="col-span-6">
                    <div className="flex items-center">
                      <input
                        id="active"
                        name="active"
                        type="checkbox"
                        checked={formState.active}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="active" className="ml-2 block text-sm text-gray-900">
                        Active client
                      </label>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      Uncheck if this client is currently inactive
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate("/clients")}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
