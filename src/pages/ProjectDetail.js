import React from "react";
import { useParams, Link } from "react-router-dom";
import { useDataAccess } from '../hooks/useDataAccess';

const statusStyles = {
  ACTIVE: "bg-green-100 text-green-800",
  PLANNING: "bg-gray-100 text-gray-700",
  REVIEW: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-blue-100 text-blue-800",
};

export default function ProjectDetail({ projects, clients, communications = [], documents = [], team = [], users = [] }) {
  const { projectId } = useParams();
  const { getFilteredClients, getFilteredUsers, getFilteredTeam } = useDataAccess();
  
  // Get filtered data
  const filteredClients = getFilteredClients(clients);
  const filteredUsers = getFilteredUsers(users);
  const filteredTeam = getFilteredTeam(team);
  
  // Combine users and team for owner lookup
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
  
  const project = projects.find(p => `${p.id}` === `${projectId}`);
  
  if (!project) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Project Not Found</h1>
          <p className="text-gray-600 mb-6">The project you're looking for doesn't exist or you don't have permission to view it.</p>
          <Link 
            to="/projects"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const client = filteredClients.find(c => c.id === project.clientId);
  const owner = allOwners.find(o => String(o.id) === String(project.ownerId));
  const ownerName = owner 
    ? (owner.firstName && owner.lastName ? `${owner.firstName} ${owner.lastName}` : owner.name)
    : 'Unassigned';

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link 
          to="/projects"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Projects
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
              <div className="flex items-center mt-2">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusStyles[project.status] || 'bg-gray-100 text-gray-800'}`}>
                  {project.status}
                </span>
                <div className="ml-4 flex items-center">
                  <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${project.progress || 0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600">{project.progress || 0}% complete</span>
                </div>
              </div>
            </div>
            <Link
              to={`/projects/${project.id}/edit`}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
            >
              Edit Project
            </Link>
          </div>
        </div>
        
        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Client</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {client ? (
                  <Link to={`/clients/${client.id}`} className="text-blue-600 hover:text-blue-800">
                    {client.name}
                  </Link>
                ) : (
                  <span className="text-gray-500">No client assigned</span>
                )}
              </dd>
            </div>
            
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Project Owner</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {owner ? (
                  <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                      <span className="text-white font-medium text-xs">
                        {ownerName.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium">{ownerName}</div>
                      {owner.email && (
                        <div className="text-xs text-gray-500">{owner.email}</div>
                      )}
                    </div>
                  </div>
                ) : (
                  <span className="text-gray-500">Unassigned</span>
                )}
              </dd>
            </div>
            
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Budget</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                ${(project.budget || 0).toLocaleString()}
              </dd>
            </div>
            
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Due Date</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {project.due || 'No due date set'}
              </dd>
            </div>
            
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Progress</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                <div className="flex items-center">
                  <div className="w-48 bg-gray-200 rounded-full h-3 mr-4">
                    <div
                      className="bg-blue-600 h-3 rounded-full"
                      style={{ width: `${project.progress || 0}%` }}
                    ></div>
                  </div>
                  <span className="font-medium">{project.progress || 0}%</span>
                </div>
              </dd>
            </div>
            
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : 'Unknown'}
              </dd>
            </div>
            
            {project.desc && (
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Description</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                  {project.desc}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Documents Section */}
      {documents && documents.length > 0 && (
        <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Project Documents</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Files and documents related to this project.</p>
          </div>
          <div className="border-t border-gray-200">
            <ul className="divide-y divide-gray-200">
              {documents.map((doc) => (
                <li key={doc.id} className="px-4 py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{doc.name}</div>
                      <div className="text-sm text-gray-500">{doc.description}</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(doc.date).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
