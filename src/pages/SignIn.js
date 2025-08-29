import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { useOrganization } from "../contexts/OrganizationContext";
import { findOrCreateOrganization, findOrCreateUser } from "../utils/auth";

export default function SignIn() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { updateSession } = useOrganization();

  async function handleGoogleLogin({ credential }) {
    setLoading(true);
    setError("");
    
    try {
      const googleUser = jwtDecode(credential);
      console.log('Google login for:', googleUser.email);

      // Find or create organization based on email domain
      const organization = await findOrCreateOrganization(googleUser.email);
      console.log('Organization resolved:', organization.name, organization.id);
      
      // Find or create user in the correct organization
      const user = await findOrCreateUser(
        googleUser.email,
        googleUser.given_name || "",
        googleUser.family_name || "",
        organization.id
      );
      console.log('User resolved:', user.email, user.id, 'in org:', user.organizationId);

      // Verify user belongs to the organization
      if (user.organizationId !== organization.id) {
        console.error('User organization mismatch!', {
          userOrg: user.organizationId,
          resolvedOrg: organization.id
        });
        setError("Account organization mismatch. Please contact support.");
        setLoading(false);
        return;
      }

      // Save to context and session
      updateSession(user, organization);
      
      // Redirect based on setup status
      if (!organization.isSetupComplete && user.role === 'ADMIN') {
        console.log('Redirecting to setup');
        navigate("/welcome-setup");
      } else {
        console.log('Redirecting to dashboard');
        navigate("/");
      }
      
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Clyent</h1>
          <p className="text-gray-600">Sign in with your Google account to continue</p>
        </div>
        
        {error && (
          <div className="mb-4 p-4 text-red-700 bg-red-100 border border-red-300 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        <div className="flex justify-center mb-6">
          <GoogleLogin
            onSuccess={handleGoogleLogin}
            onError={() => setError("Google Login Failed. Please try again.")}
            disabled={loading}
            size="large"
            shape="rectangular"
            text="signin_with"
          />
        </div>
        
        {loading && (
          <div className="mt-4 text-center">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-sm text-gray-600">Setting up your account...</p>
          </div>
        )}
        
        <div className="mt-8 text-xs text-center text-gray-500 space-y-2">
          <p>By signing in, you agree to our Terms of Service and Privacy Policy.</p>
          <p>Sign in with any Google account to get started.</p>
        </div>
      </div>
    </div>
  );
}
