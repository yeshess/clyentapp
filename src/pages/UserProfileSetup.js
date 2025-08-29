import React, { useState } from "react";
import { API_BASE } from "../config";

export default function UserProfileSetup({ googleUser, onSave }) {
  const [firstName, setFirstName] = useState(googleUser?.given_name || "");
  const [lastName, setLastName] = useState(googleUser?.family_name || "");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState(googleUser?.email || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    // Update user and organization in db.json (json-server)
    await fetch(`${API_BASE}/user`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName, lastName, email })
    });
    await fetch(`${API_BASE}/organization`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: company })
    });
    setLoading(false);
    onSave && onSave({ firstName, lastName, email, company });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white shadow rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6">Welcome! Tell us about you</h2>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            type="text"
            className="border p-2 rounded"
            placeholder="First Name"
            required
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
          />
          <input
            type="text"
            className="border p-2 rounded"
            placeholder="Last Name"
            required
            value={lastName}
            onChange={e => setLastName(e.target.value)}
          />
          <input
            type="text"
            className="border p-2 rounded"
            placeholder="Company Name"
            required
            value={company}
            onChange={e => setCompany(e.target.value)}
          />
          <input
            type="email"
            className="border p-2 rounded"
            placeholder="Email Address"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            disabled // Email typically shouldn't be changed if from Google SSO
          />
          <button
            type="submit"
            className="bg-blue-600 text-white rounded py-2 mt-4 font-semibold"
            disabled={loading}
          >
            {loading ? "Saving..." : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
