import React, { useState, useRef, useEffect } from "react";

export default function Navbar({ onSearch, notifications = [] }) {
  const [query, setQuery] = useState("");
  const [showNotif, setShowNotif] = useState(false);
  const notifDropdownRef = useRef();

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        notifDropdownRef.current &&
        !notifDropdownRef.current.contains(event.target)
      ) {
        setShowNotif(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
  };

  return (
    <header className="h-16 bg-white flex items-center justify-between px-8 border-b border-slate-200/60">
      {/* Search Bar */}
      <form className="relative w-full max-w-lg" onSubmit={handleSearch}>
        <input
          type="text"
          className="transition-all border border-slate-200 rounded-lg py-2 pl-10 pr-4 w-full focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
          placeholder="Search anything…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {/* Search icon */}
        <span className="absolute left-3 top-2.5 text-blue-400">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35"/>
          </svg>
        </span>
      </form>
      {/* Notifications */}
      <div className="ml-6 relative" ref={notifDropdownRef}>
        <button
          type="button"
          className="relative inline-flex items-center justify-center p-2 rounded-full hover:bg-blue-50 transition"
          onClick={() => setShowNotif(!showNotif)}
        >
          <svg
            className="w-6 h-6 text-blue-400"
            fill="none" stroke="currentColor" strokeWidth="2"
            viewBox="0 0 24 24"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          {notifications.length > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-blue-400 rounded-full"></span>
          )}
        </button>
        {showNotif && (
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg z-50 border border-slate-100 py-3">
            <div className="px-4 pb-2 text-xs uppercase text-slate-500 font-bold">Notifications</div>
            <ul>
              {notifications.length > 0 ? (
                notifications.map((n, i) => (
                  <li key={i} className="px-4 py-2 flex items-start gap-2 hover:bg-blue-50 transition">
                    <span className="mt-1 w-2 h-2 rounded-full bg-blue-400"></span>
                    <span className="text-sm text-slate-700">{n.message}</span>
                    <span className="ml-auto text-xs text-slate-400">{n.time}</span>
                  </li>
                ))
              ) : (
                <li className="px-4 py-4 text-slate-500 text-sm text-center">No new notifications.</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
