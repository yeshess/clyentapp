import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useOrganization } from '../contexts/OrganizationContext';

const icons = {
  dashboard: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round"
         className="min-w-[20px] transition" viewBox="0 0 24 24">
      <rect width="7" height="9" x="3" y="3" rx="1"/>
      <rect width="7" height="5" x="14" y="3" rx="1"/>
      <rect width="7" height="9" x="14" y="12" rx="1"/>
      <rect width="7" height="5" x="3" y="16" rx="1"/>
    </svg>
  ),
  projects: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round"
         className="min-w-[20px] transition" viewBox="0 0 24 24">
      <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>
    </svg>
  ),
  analytics: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round"
         className="min-w-[20px] transition" viewBox="0 0 24 24">
      <path d="M3 3v16a2 2 0 0 0 2 2h16"/>
      <path d="M18 17V9"/>
      <path d="M13 17V5"/>
      <path d="M8 17v-3"/>
    </svg>
  ),
  clients: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round"
         className="min-w-[20px] transition" viewBox="0 0 24 24">
      <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
      <rect width="20" height="14" x="2" y="6" rx="2"/>
    </svg>
  ),
  team: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round"
         className="min-w-[20px] transition" viewBox="0 0 24 24">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  plus: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round"
         className="w-4 h-4 mr-2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M8 12h8"></path>
      <path d="M12 8v8"></path>
    </svg>
  ),
};

const navItems = [
  { name: "Dashboard", to: "/", icon: icons.dashboard },
  { name: "Clients", to: "/clients", icon: icons.clients },
  { name: "Projects", to: "/projects", icon: icons.projects },
  { name: "Analytics", to: "/analytics", icon: icons.analytics },
  { name: "Team", to: "/team", icon: icons.team }
];

export default function Sidebar({ organization = {}, user = {} }) {
  const navigate = useNavigate();
  const { logout } = useOrganization();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials =
    ((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase();

  const handleLogoutClick = (e) => {
    e.preventDefault();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="fixed inset-y-0 z-10 w-64 bg-white/80 border-r border-slate-200/60 flex flex-col">
      <div className="flex items-center gap-3 border-b border-slate-200/60 p-6">
        <div className="w-10 h-10 bg-gradient-to-r from-emerald-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
            viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            className="lucide-brain w-5 h-5 text-white"
          >
            <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/>
            <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>
            <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/>
            <path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/>
            <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/>
            <path d="M3.477 10.896a4 4 0 0 1 .585-.396"/>
            <path d="M19.938 10.5a4 4 0 0 1 .585.396"/>
            <path d="M6 18a4 4 0 0 1-1.967-.516"/>
            <path d="M19.967 17.484A4 4 0 0 1 18 18"/>
          </svg>
        </div>
        <h2 className="font-bold text-slate-800 text-lg tracking-tight">Clyent</h2>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium ring-offset-background h-10 px-4 py-2 w-full mb-4 transition bg-gradient-to-r from-emerald-500 to-blue-600 text-white hover:opacity-90 shadow"
          type="button"
          onClick={() => navigate("/projects/new")}
        >
          {icons.plus}New Project
        </button>
        <ul className="flex flex-col gap-1">
          {navItems.map(item => (
            <li key={item.name}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  "flex items-center gap-3 px-4 py-3 font-medium rounded-xl transition-all duration-200 group " +
                  (isActive
                    ? "bg-blue-600 text-white font-semibold shadow"
                    : "hover:bg-gradient-to-r hover:from-emerald-50 hover:to-blue-50 text-slate-900")
                }
              >
                {item.icon}
                <span className="truncate">{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2 border-t border-slate-200/60 p-4 bg-slate-50/50 relative">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setMenuOpen(m => !m)}>
          <span className="relative flex shrink-0 overflow-hidden rounded-full w-10 h-10 ring-2 ring-blue-200 bg-blue-600 items-center justify-center text-white font-bold text-lg">
            {initials || "?"}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-900 text-sm truncate">{user.firstName} {user.lastName}</p>
            <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold text-xs ${
              user.role === 'ADMIN' 
                ? 'bg-purple-100 text-purple-800 border-purple-200' 
                : 'bg-blue-100 text-blue-800 border-blue-200'
            }`}>
              {user.role || "USER"}
            </div>
          </div>
        </div>
        {menuOpen && (
          <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-44 bg-white rounded-xl shadow-lg z-30 border border-slate-100 mt-3">
            <button className="w-full flex items-center gap-2 px-4 py-3 hover:bg-blue-50"
              onClick={() => {
                setMenuOpen(false);
                navigate('/user-settings');
              }}>
              <span role="img" aria-label="settings">⚙️</span>
              User Settings
            </button>
            <button className="w-full flex items-center gap-2 px-4 py-3 hover:bg-blue-50 text-red-500"
              onClick={handleLogoutClick}>
              <span role="img" aria-label="logout">🚪</span>
              Log Out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
