import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOrganization } from "../contexts/OrganizationContext";
import { API_BASE } from "../config";

export default function SignIn() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();
  const { updateSession } = useOrganization();

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      if (isRegister) {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        const organizationDomain = email.split('@')[1] || "";
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, firstName, lastName, organizationDomain })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Registration failed");
        }
        // After registration, immediately log in
        const loginRes = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const loginData = await loginRes.json();
        if (!loginRes.ok) {
          throw new Error(loginData.error || "Login failed after registration");
        }
        const { user, organization } = loginData;
        updateSession(user, organization);
        if (!organization?.isSetupComplete && user.role === 'ADMIN') {
          navigate("/welcome-setup");
        } else {
          navigate("/");
        }
        return;
      } else {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Login failed");
        }
        const { user, organization } = data;
        updateSession(user, organization);
      }
      
      // Redirect based on setup status
      const orgCheck = JSON.parse(localStorage.getItem('sessionOrg'));
      const userCheck = JSON.parse(localStorage.getItem('sessionUser'));
      if (orgCheck && userCheck && !orgCheck.isSetupComplete && userCheck.role === 'ADMIN') {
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
        
        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          {isRegister && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" className="border p-2 rounded" placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} />
              <input type="text" className="border p-2 rounded" placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          )}
          <input type="email" className="border p-2 rounded" placeholder="Email" required value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" className="border p-2 rounded" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} />
          {isRegister && (
            <input type="password" className="border p-2 rounded" placeholder="Confirm Password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
          )}
          <button type="submit" className="bg-blue-600 text-white rounded py-2 mt-2 font-semibold" disabled={loading}>
            {loading ? (isRegister ? "Creating account..." : "Signing in...") : (isRegister ? "Create Account" : "Sign In")}
          </button>
        </form>
        
        {loading && (
          <div className="mt-4 text-center">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-sm text-gray-600">Setting up your account...</p>
          </div>
        )}
        
        <div className="mt-8 text-xs text-center text-gray-500 space-y-2">
          <p>By signing in, you agree to our Terms of Service and Privacy Policy.</p>
          <p>
            {isRegister ? (
              <>
                Already have an account? {" "}
                <button className="underline" onClick={() => { setIsRegister(false); setError(""); }}>Sign in</button>
              </>
            ) : (
              <>
                Don't have an account? {" "}
                <button className="underline" onClick={() => { setIsRegister(true); setError(""); }}>Create one</button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
