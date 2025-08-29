import React from 'react';
import { Link } from 'react-router-dom';
import { useOrganization } from '../contexts/OrganizationContext';

export default function Unauthorized() {
  const { currentUser } = useOrganization();
  
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-red-100 mb-6">
          <svg
            className="h-12 w-12 text-red-600"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728"
            />
          </svg>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-xl text-gray-600 mb-8">
          You don't have permission to access this resource.
        </p>
        
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto mb-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-700">Current Role:</span>
            <span className="font-semibold px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
              {currentUser?.role || 'Unknown'}
            </span>
          </div>
          
          <p className="text-gray-600 text-sm mb-4">
            Contact your organization administrator if you need additional permissions to access this feature.
          </p>
          
          <div className="text-xs text-gray-500">
            <p>Organization: {currentUser?.organizationId}</p>
            <p>User: {currentUser?.email}</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <Link 
            to="/" 
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Return to Dashboard
          </Link>
          
          <div className="block">
            <Link 
              to="/user-settings" 
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              View Your Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
