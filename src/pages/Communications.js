import React from "react";

export default function Communications({ communications = [], team = [] }) {
  return (
    <div className="p-6 md:p-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Communications</h1>
      {/* Team Info (if available) */}
      {team.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Team Members</h2>
          <div className="flex flex-wrap gap-4">
            {team.map(member => (
              <div
                key={member.id}
                className="flex flex-col items-center bg-slate-100 rounded-2xl p-4 min-w-[120px] shadow-sm"
              >
                <span className="bg-gradient-to-r from-emerald-500 to-blue-500 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg uppercase">
                  {member.name?.[0] || "?"}
                </span>
                <span className="mt-2 font-medium text-slate-900">{member.name}</span>
                <span className="text-sm text-slate-600">{member.role}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Communications List */}
      <div>
        <h2 className="text-xl font-semibold text-slate-800 mb-2">Messages</h2>
        {communications.length === 0 ? (
          <div className="italic text-slate-400 p-8 text-center">No communications yet.</div>
        ) : (
          <ul className="space-y-5">
            {communications.map(msg => (
              <li
                key={msg.id}
                className="border rounded-xl p-4 shadow hover:shadow-md bg-white"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-slate-900">{msg.subject || "Message"}</span>
                  <span className="text-xs text-slate-400">{msg.date}</span>
                </div>
                <div className="text-slate-700">{msg.body || msg.desc}</div>
                {msg.sender && (
                  <div className="mt-2 text-sm text-slate-500">From: {msg.sender}</div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
