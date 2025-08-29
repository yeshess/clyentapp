import React, { useState, useEffect } from "react";
import { API_BASE } from "../config";

export default function ClientNotes({ clientId }) {
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch notes on mount (and after any add/delete)
  async function fetchNotes() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/notes?clientId=${clientId}`);
      const data = await res.json();
      setNotes(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError("Unable to load notes from server.");
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line
  }, [clientId]);

  async function handleAdd(e) {
    e.preventDefault();
    if (noteText.trim().length > 0) {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_BASE}/notes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: Date.now(),
            text: noteText,
            date: new Date().toISOString(),
            clientId: Number(clientId),
          })
        });
        if (!response.ok) throw new Error("Failed to save note.");
        setNoteText("");
        fetchNotes();
      } catch (err) {
        setError("Could not save note. Check db.json and json-server.");
      }
      setLoading(false);
    }
  }

  async function handleDelete(noteId) {
    setLoading(true);
    setError("");
    try {
        const response = await fetch(`${API_BASE}/notes/${noteId}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Failed to delete note.");
        await fetchNotes();
    } catch (err) {
        setError("Could not delete note. Check db.json and json-server.");
  }
  setLoading(false);
}

  return (
    <section className="bg-white shadow rounded-lg p-6 mb-10">
      <h2 className="text-xl font-bold mb-3 text-slate-900">Notes</h2>
      {error && (
        <div className="text-red-600 font-semibold mb-2">{error}</div>
      )}
      <form onSubmit={handleAdd} className="mb-4">
        <textarea
          placeholder="Enter note..."
          value={noteText}
          className="w-full border p-2 rounded"
          onChange={e => setNoteText(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="mt-2 bg-blue-600 text-white px-4 py-2 rounded font-semibold"
          disabled={loading || noteText.trim().length === 0}
        >
          {loading ? "Saving..." : "Add Note"}
        </button>
      </form>
      <ul>
        {notes.length === 0 ? (
          <li className="text-gray-400 italic">No notes yet for this client.</li>
        ) : (
          notes.map(n => (
            <li key={n.id} className="border rounded px-3 py-2 mb-2 flex flex-col">
              <div className="flex items-center justify-between">
                <span>{n.text}</span>
                <button
                  onClick={() => handleDelete(n.id)}
                  className="text-red-600 text-xs px-2"
                  disabled={loading}
                >
                  Delete
                </button>
              </div>
              <div className="text-xs text-gray-500">{n.date?.slice(0, 16)}</div>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
