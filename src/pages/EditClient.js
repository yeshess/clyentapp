import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import ClientDocuments from "../components/ClientDocuments";
import ClientNotes from "../components/ClientNotes";
import { API_BASE } from "../config";

export default function EditClient({
  clients = [],
  projects = [],
  team = [],
  documents = [],
  fetchDocuments,
  onSave,
}) {
  const { clientId } = useParams();
  const client = clients.find((c) => Number(c.id) === Number(clientId));
  const clientProjects = projects.filter(p => Number(p.clientId) === Number(clientId));
  const clientDocuments = documents.filter(doc => Number(doc.clientId) === Number(clientId));
  const totalBudget = clientProjects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
  const currentOwnerId = clientProjects.find((p) => p.ownerId)?.ownerId || "";
  const currentOwner = team.find((t) => Number(t.id) === Number(currentOwnerId));

  const [editingInfo, setEditingInfo] = useState(false);
  const [infoForm, setInfoForm] = useState({
    name: "",
    active: true,
    email: "",
    phone: "",
    primaryContact: "",
    address: "",
    accountOwnerId: currentOwnerId,
    budget: totalBudget,
  });

  useEffect(() => {
    if (client) {
      setInfoForm({
        name: client.name || "",
        active: !!client.active,
        email: client.email || "",
        phone: client.phone || "",
        primaryContact: client.primaryContact || "",
        address: client.address || "",
        accountOwnerId: currentOwnerId,
        budget: totalBudget,
      });
    }
  }, [client, currentOwnerId, totalBudget]);

  function handleInfoChange(e) {
    const { name, value, type, checked } = e.target;
    setInfoForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleInfoSave(e) {
    e.preventDefault();
    // Update projects for owner/budget if needed
    const updates = [];
    if (infoForm.accountOwnerId !== currentOwnerId || Number(infoForm.budget) !== totalBudget) {
      const perProjectBudget = clientProjects.length
        ? Math.floor(Number(infoForm.budget) / clientProjects.length)
        : 0;
      clientProjects.forEach((project) => {
        const newOwnerId =
          infoForm.accountOwnerId !== currentOwnerId
            ? Number(infoForm.accountOwnerId)
            : project.ownerId;
        const newBudget =
          Number(infoForm.budget) !== totalBudget ? perProjectBudget : project.budget;
        if (newOwnerId !== project.ownerId || Number(newBudget) !== Number(project.budget)) {
          updates.push(
            fetch(
              `${API_BASE}/projects/${project.id}`,
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...project, ownerId: newOwnerId, budget: Number(newBudget) }),
              }
            )
          );
        }
      });
    }
    if (updates.length > 0) await Promise.all(updates);

    if (onSave) {
      await onSave({
        ...client,
        name: infoForm.name,
        active: infoForm.active,
        email: infoForm.email,
        phone: infoForm.phone,
        primaryContact: infoForm.primaryContact,
        address: infoForm.address,
        budget: Number(infoForm.budget),
      });
    }
    setEditingInfo(false);
  }

  if (!client) return <div className="p-10 text-center">Client not found.</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Client Info Section */}
      <section className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-slate-900">Client Info</h2>
          {!editingInfo && (
            <button
              className="px-4 py-1 rounded bg-yellow-200 text-yellow-800 font-semibold"
              onClick={() => setEditingInfo(true)}
            >
              Edit
            </button>
          )}
        </div>
        {editingInfo ? (
          <form onSubmit={handleInfoSave} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
            <div>
              <label className="block font-semibold mb-1">Name</label>
              <input name="name" value={infoForm.name} onChange={handleInfoChange} className="w-full border p-2 rounded" required />
            </div>
            <div className="flex items-center gap-2 mt-6 md:mt-0">
              <input type="checkbox" name="active" checked={infoForm.active} onChange={handleInfoChange} />
              <label className="font-semibold">Active Client</label>
            </div>
            <div>
              <label className="block font-semibold mb-1">Email</label>
              <input name="email" value={infoForm.email} onChange={handleInfoChange} className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Phone</label>
              <input name="phone" value={infoForm.phone} onChange={handleInfoChange} className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Primary Contact</label>
              <input name="primaryContact" value={infoForm.primaryContact} onChange={handleInfoChange} className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Address</label>
              <input name="address" value={infoForm.address} onChange={handleInfoChange} className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Account Owner</label>
              <select name="accountOwnerId" value={infoForm.accountOwnerId || ""} onChange={handleInfoChange} className="w-full border p-2 rounded">
                <option value="">-- None --</option>
                {team.map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Budget</label>
              <input type="number" name="budget" value={infoForm.budget} onChange={handleInfoChange} className="w-full border p-2 rounded" min={0} />
            </div>
            <div className="col-span-2 mt-4">
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded font-semibold mr-2">
                Save
              </button>
              <button type="button" className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded font-semibold" onClick={() => setEditingInfo(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
            <div><span className="font-semibold">Name:</span> {client.name}</div>
            <div>
              <span className="font-semibold">Status:</span>{" "}
              <span className={`px-2 py-1 text-xs rounded-full ${client.active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-700"}`}>
                {client.active ? "Active" : "Inactive"}
              </span>
            </div>
            <div><span className="font-semibold">Email:</span> {client.email}</div>
            <div><span className="font-semibold">Phone:</span> {client.phone}</div>
            <div><span className="font-semibold">Primary Contact:</span> {client.primaryContact}</div>
            <div><span className="font-semibold">Address:</span> {client.address}</div>
            <div>
              <span className="font-semibold">Account Owner:</span>{" "}
              {currentOwner ? currentOwner.name : <span className="italic text-gray-400">None</span>}
            </div>
            <div>
              <span className="font-semibold">Budget:</span> ${totalBudget.toLocaleString()}
            </div>
          </div>
        )}
      </section>

      {/* Projects Section */}
      <section className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-bold mb-3 text-slate-900">Projects</h2>
        {clientProjects.length === 0 ? (
          <div className="italic text-slate-400">No projects linked</div>
        ) : (
          <table className="w-full mb-3">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Project</th>
                <th className="text-left py-2">Status</th>
                <th className="text-left py-2">Budget</th>
                <th className="text-left py-2">Due</th>
                <th className="text-left py-2"></th>
              </tr>
            </thead>
            <tbody>
              {clientProjects.map((p) => (
                <tr key={p.id} className="border-b group hover:bg-slate-50">
                  <td>
                    <Link to={`/projects/${p.id}`}
                      className="text-blue-600 underline hover:text-blue-800">{p.name}</Link>
                  </td>
                  <td>
                    <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">{p.status}</span>
                  </td>
                  <td>${p.budget?.toLocaleString()}</td>
                  <td>{p.due}</td>
                  <td>
                    <Link to={`/projects/${p.id}/edit`}
                      className="text-xs px-3 py-1 rounded bg-yellow-100 text-yellow-800 font-semibold hover:bg-yellow-200">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Documents */}
      <ClientDocuments
        clientId={clientId}
        documents={clientDocuments}
        refresh={fetchDocuments}
      />

      {/* Notes */}
      <ClientNotes clientId={clientId} />
    </div>
  );
}
