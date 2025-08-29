import React, { useState } from "react";
import { FileUploader } from "react-drag-drop-files";
import { API_BASE } from "../config";

const fileTypes = ["JPG", "PNG", "PDF", "MP3", "MP4"];

export default function ClientDocuments({ clientId, documents = [], refresh }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [docName, setDocName] = useState("");
  const [docDesc, setDocDesc] = useState("");
  const [selectedDoc, setSelectedDoc] = useState(null);

  const handleChange = file => setSelectedFile(file);

  async function handleUpload(e) {
    e.preventDefault();
    if (selectedFile && docName) {
      // Convert file to base64 or use ObjectURL for demo. For production: real file upload endpoint!
      const url = URL.createObjectURL(selectedFile);
      await fetch(`${API_BASE}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: Number(clientId),
          name: docName,
          description: docDesc,
          url,
          date: new Date().toISOString(),
          type: selectedFile.type,
          id: Date.now()
        })
      });
      setSelectedFile(null); setDocName(""); setDocDesc("");
      refresh(); // reload documents from backend
    }
  }

  async function handleDelete(id) {
    await fetch(`${API_BASE}/documents/${id}`, { method: "DELETE" });
    refresh();
  }

  function handleOpen(doc) { setSelectedDoc(doc); }
  function handleClose() { setSelectedDoc(null); }

  return (
    <section className="bg-white shadow rounded-lg p-6 mb-10">
      <h2 className="text-xl font-bold mb-3 text-slate-900">Documents</h2>
      <form onSubmit={handleUpload} className="mb-4">
        <FileUploader handleChange={handleChange} name="file" types={fileTypes} multiple={false} label="Drag & drop here, or click to choose a file"/>
        <input type="text" placeholder="Document Name" value={docName} className="w-full border mt-2 p-2 rounded"
          onChange={e => setDocName(e.target.value)} required/>
        <textarea placeholder="Description" value={docDesc}
          className="w-full border mt-2 p-2 rounded" onChange={e => setDocDesc(e.target.value)}/>
        <button type="submit" className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded font-semibold">Upload</button>
      </form>
      <ul>
        {documents.map(doc => (
          <li key={doc.id} className="border rounded px-3 py-2 flex flex-col mb-2">
            <div className="flex items-center justify-between">
              <span className="font-medium cursor-pointer text-blue-800 hover:underline" onClick={() => handleOpen(doc)}>
                {doc.name}
              </span>
              <button onClick={() => handleDelete(doc.id)} className="text-red-600 text-xs px-2">Delete</button>
            </div>
            <div className="text-xs text-gray-500">{doc.date?.slice(0, 10)} | {doc.description}</div>
            <div className="mt-2">
              {doc.type.startsWith("image/") && (
                <img src={doc.url} alt={doc.name} style={{ maxWidth: 60, cursor: "pointer" }} onClick={() => handleOpen(doc)} />
              )}
              {doc.type === "application/pdf" && (
                <span className="text-blue-700 underline cursor-pointer" onClick={() => handleOpen(doc)}>PDF Preview</span>
              )}
              {doc.type.startsWith("audio/") && (
                <span className="text-blue-700 underline cursor-pointer" onClick={() => handleOpen(doc)}>Audio Preview</span>
              )}
              {doc.type.startsWith("video/") && (
                <span className="text-blue-700 underline cursor-pointer" onClick={() => handleOpen(doc)}>Video Preview</span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center" onClick={handleClose}>
          <div className="bg-white rounded-lg p-8 relative" style={{width: "80vw", maxWidth: "1100px", height: "80vh", maxHeight: "900px", overflowY: "auto"}} onClick={e => e.stopPropagation()}>
            <button onClick={handleClose} className="absolute top-2 right-2 text-lg text-gray-600 hover:text-red-600 font-bold">&times;</button>
            <h3 className="font-bold mb-3 text-lg">{selectedDoc.name}</h3>
            <div className="mb-2 text-sm text-gray-700">{selectedDoc.description}</div>
            <div>
              {selectedDoc.type.startsWith("image/") && (
                <img src={selectedDoc.url} alt={selectedDoc.name} style={{ maxWidth: "100%", maxHeight: "700px" }} />
              )}
              {selectedDoc.type === "application/pdf" && (
                <iframe src={selectedDoc.url} style={{ width: "100%", height: "700px" }} title={selectedDoc.name} />
              )}
              {selectedDoc.type.startsWith("audio/") && (
                <audio controls src={selectedDoc.url} style={{ width: "100%" }} />
              )}
              {selectedDoc.type.startsWith("video/") && (
                <video controls src={selectedDoc.url} style={{ width: "100%", maxHeight: "700px" }} />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
