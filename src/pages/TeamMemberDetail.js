import React from "react";
import { useParams, Link } from "react-router-dom";
import { useDataAccess } from '../hooks/useDataAccess';

export default function TeamMemberDetail({ team = [], users = [] }) {
  const { memberId } = useParams();
  const { getFilteredUsers, getFilteredTeam } = useDataAccess();
  
  // Get filtered data
  const filteredUsers = getFilteredUsers(users);
  const filteredTeam = getFilteredTeam(team);
  
  // First try to find in users collection, then team collection
  let member = filteredUsers.find(u => `${u.id}` === memberId);
  
  if (!member) {
    const teamMember = filteredTeam.find(t => `${t.id}` === memberId);
    if (teamMember) {
      // Convert team member format to user format
      member = {
        ...teamMember,
        firstName: teamMember.name?.split(' ')[0] || '',
        lastName: teamMember.name?.split(' ').slice(1).join(' ') || '',
        email: teamMember.email || '',
        role: teamMember.role || 'USER'
      };
    }
  }

  if (!member) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Team Member Not Found</h1>
          <p className="text-gray-600 mb-6">The team member you're looking for doesn't exist or you don't have permission to view them.</p>
          <Link 
            to="/team"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            Back to Team
          </Link>
        </div>
      </div>
    );
  }

  const memberName = member.firstName && member.lastName 
    ? `${member.firstName} ${member.lastName}`
    : member.name || 'Unknown';
  const initials = memberName.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link 
          to="/team"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Team
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <div className="flex items-center">
            <div className="h-16 w-16 rounded-full bg-blue-500 flex items-center justify-center mr-4">
              <span className="text-white font-bold text-xl">
                {initials}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{memberName}</h1>
              <div className="flex items-center mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  member.role === 'ADMIN' 
                    ? 'bg-purple-100 text-purple-800' 
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {member.role}
                </span>
                {member.isActive !== false && (
                  <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {member.email || 'Not provided'}
              </dd>
            </div>
            
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Job Title</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {member.jobTitle || 'Not specified'}
              </dd>
            </div>
            
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Role</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {member.role}
              </dd>
            </div>
            
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Member Since</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : 'Unknown'}
              </dd>
            </div>
          </dl>
        </div>
        
        <div className="px-4 py-5 sm:px-6 bg-gray-50">
          <Link
            to={`/team/${member.id}/edit`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium mr-3"
          >
            Edit Member
          </Link>
        </div>
      </div>
    </div>
  );
}
