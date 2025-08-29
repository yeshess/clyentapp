import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDataAccess } from '../hooks/useDataAccess';
import { useOrganization } from '../contexts/OrganizationContext';

export default function Team({ team = [], users = [], onDelete }) {
  const [inviteCopied, setInviteCopied] = useState(false);
  const { getFilteredUsers, getFilteredTeam } = useDataAccess();
  const { currentUser } = useOrganization();
  
  // Use users collection as primary source, fallback to team
  const filteredUsers = getFilteredUsers(users);
  const filteredTeam = getFilteredTeam(team);
  
  // Combine and deduplicate - prioritize users collection
  const allTeamMembers = [...filteredUsers];
  filteredTeam.forEach(teamMember => {
    if (!filteredUsers.find(user => user.id === teamMember.userId)) {
      allTeamMembers.push({
        ...teamMember,
        firstName: teamMember.name?.split(' ')[0] || '',
        lastName: teamMember.name?.split(' ').slice(1).join(' ') || '',
        email: teamMember.email || '',
        role: teamMember.role || 'USER'
      });
    }
  });

  function handleInviteCopy() {
    // Generate a unique invite link, replace DOMAIN below to match your deployment!
    const token = Date.now(); // Replace with more secure unique token for real use
    const inviteLink = `https://yourapp.com/join?invite=${token}`;
    navigator.clipboard.writeText(inviteLink)
      .then(() => {
        setInviteCopied(true);
        setTimeout(() => setInviteCopied(false), 2000);
      });
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Team</h1>
          <p className="text-gray-600">Manage your organization members</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleInviteCopy}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            {inviteCopied ? 'Copied!' : 'Copy Invite Link'}
          </button>
        </div>
      </div>

      {/* Team Members List */}
      {allTeamMembers.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No team members found</div>
          <p className="text-gray-400 mt-2">Invite your first team member to get started</p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {allTeamMembers.map((member) => {
              const isCurrentUser = currentUser?.id === member.id;
              const memberName = member.firstName && member.lastName 
                ? `${member.firstName} ${member.lastName}`
                : member.name || 'Unknown';
              const initials = memberName.split(' ').map(n => n[0]).join('').toUpperCase();

              return (
                <li key={member.id}>
                  <div className="flex items-center justify-between px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {initials}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center">
                          <p className="text-sm font-medium text-gray-900">
                            {memberName}
                            {isCurrentUser && (
                              <span className="ml-2 text-xs text-gray-500">(You)</span>
                            )}
                          </p>
                          <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            member.role === 'ADMIN' 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {member.role}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          {member.email && <p className="truncate">{member.email}</p>}
                          {member.jobTitle && (
                            <>
                              <span className="mx-1">•</span>
                              <p>{member.jobTitle}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {!isCurrentUser && (
                        <>
                          <Link
                            to={`/team/${member.id}`}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            View
                          </Link>
                          <Link
                            to={`/team/${member.id}/edit`}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => onDelete && onDelete(member.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            Remove
                          </button>
                        </>
                      )}
                      {isCurrentUser && (
                        <Link
                          to="/user-settings"
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Edit Profile
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
