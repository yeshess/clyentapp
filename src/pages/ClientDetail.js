import React from "react";
import { useParams, Link } from "react-router-dom";

export default function ClientDetail({ clients = [], projects = [] }) {
  const { clientId } = useParams();
  const client = clients.find(c => c.id.toString() === clientId);

  const clientProjects = projects.filter(p => p.clientId?.toString() === clientId);

  if (!client) return <div className="p-10 text-center">Client not found.</div>;

  return (
    <div className="p-10 max-w-lg mx-auto">
      <h1 className="text-3xl font-bold mb-2">{client.name}</h1>
      <div className="text-gray-700 mb-2">{client.address}</div>
      <div className="mb-1"><b>Contact:</b> {client.primaryContact}</div>
      <div className="mb-1"><b>Email:</b> {client.email}</div>
      <div className="mb-3"><b>Phone:</b> {client.phone}</div>
      <div className="mb-4 font-medium">
        <b>Projects:</b> <span className="text-blue-700">{clientProjects.length}</span>
      </div>
      <ul className="mb-6">
        {clientProjects.map(p => (
          <li key={p.id} className="text-gray-800">
            <span className="font-semibold">{p.name}</span>{" "}
            <span className="text-xs text-gray-500">(Due {p.due})</span>
          </li>
        ))}
      </ul>
      <Link
        to={`/clients/${client.id}/edit`}
        className="px-4 py-2 rounded bg-yellow-200 text-yellow-900 font-semibold"
      >
        Edit Client
      </Link>
      <Link to="/clients" className="ml-4 text-blue-600 underline">Back to Clients</Link>
    </div>
  );
}
