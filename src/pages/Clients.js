import React from "react";
import { Link } from "react-router-dom";
import { useDataAccess } from '../hooks/useDataAccess';

export default function Clients({ clients = [], projects = [] }) {
  const { getFilteredClients, getFilteredProjects } = useDataAccess();
  
  // Filter clients and projects based on admin/user permissions
  const filteredClients = getFilteredClients(clients);
  const filteredProjects = getFilteredProjects(projects, clients);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
        <Link
          to="/clients/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
        >
          Add Client
        </Link>
      </div>
      
      {filteredClients.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No clients found</div>
          <p className="text-gray-400 mt-2">Get started by adding your first client</p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredClients.map((client) => {
              // Use filtered projects instead of raw projects
              const clientProjects = filteredProjects.filter(p => String(p.clientId) === String(client.id));
              const totalBudget = clientProjects.reduce((sum, p) => sum + (p.budget || 0), 0);
              
              return (
                <li key={client.id}>
                  <Link
                    to={`/clients/${client.id}`}
                    className="block hover:bg-gray-50 px-4 py-4 sm:px-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                            <span className="text-white font-medium text-sm">
                              {client.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {client.name}
                            </p>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              client.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {client.active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <p className="truncate">{client.email}</p>
                            {client.phone && (
                              <>
                                <span className="mx-1">•</span>
                                <p>{client.phone}</p>
                              </>
                            )}
                          </div>
                          {client.primaryContact && (
                            <div className="text-sm text-gray-500">
                              Contact: {client.primaryContact}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end text-sm text-gray-500">
                        <div className="flex items-center mb-1">
                          <span className="font-medium text-gray-900">
                            {clientProjects.length} project{clientProjects.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                        {totalBudget > 0 && (
                          <div className="font-medium text-gray-900">
                            ${totalBudget.toLocaleString()}
                          </div>
                        )}
                        {clientProjects.length > 0 && (
                          <div className="text-xs text-gray-400 mt-1">
                            {clientProjects.map(p => p.name).join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
