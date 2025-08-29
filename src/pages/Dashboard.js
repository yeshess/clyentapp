import React from "react";
import { Link } from "react-router-dom";

const statusStyles = {
  ACTIVE: "bg-green-100 text-green-800",
  PLANNING: "bg-gray-100 text-gray-700",
  REVIEW: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-blue-100 text-blue-800",
};

export default function Dashboard({ projects, clients, activities, user, organization }) {
  const activeProjects = projects.filter(p => p.status === "ACTIVE").length;
  const totalBudget = projects.reduce((a, p) => a + (p.budget ?? 0), 0);

  // Show the 5 latest projects by updatedAt, fallback to id or entry order if missing
  const recent = [...projects]
    .sort((a, b) =>
      b.updatedAt && a.updatedAt
        ? new Date(b.updatedAt) - new Date(a.updatedAt)
        : b.id - a.id
    )
    .slice(0, 5);

  // Get 5 most recent activities
  const recentActivities = [...activities]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Welcome/header/statistics */}
        <h2 className="text-3xl font-extrabold text-slate-900 mb-1">
          {organization?.name ? `${organization.name} Dashboard` : "Welcome"}
        </h2>
        <p className="text-slate-600 mb-6">
          Hi {user?.firstName ?? "Admin"}, here's what's happening with your projects today.
        </p>
        {/* Stat Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <SummaryCard label="Total Projects" value={projects.length} />
          <SummaryCard label="Active Projects" value={activeProjects} />
          <SummaryCard label="Total Budget" value={"$" + totalBudget.toLocaleString()} />
          <SummaryCard label="Clients" value={clients.length} />
        </div>
        {/* Dashboard grid: main col (Recent Projects) and sidebar */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT: Recent Projects */}
          <div className="flex-1 flex flex-col gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-2xl font-bold text-slate-900">Recent Projects</h2>
                <Link
                  to="/projects"
                  className="rounded-lg border border-slate-200 bg-white h-10 px-5 flex items-center font-semibold text-slate-900 hover:bg-slate-50 transition"
                >
                  View All
                </Link>
              </div>
              <div className="flex flex-col gap-3">
                {recent.length === 0 && (
                  <div className="italic text-slate-400 py-8 text-center">No projects found.</div>
                )}
                {recent.map((project) => (
                  <div
                    key={project.id}
                    className="bg-slate-50 rounded-lg px-5 py-4 flex flex-col gap-1"
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold text-base sm:text-lg text-slate-900">
                        {project.name}
                      </span>
                      {project.status && (
                        <span
                          className={`${statusStyles[project.status] || ""} font-semibold text-xs rounded-full px-2.5 py-0.5`}
                        >
                          {project.status}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="w-32 sm:w-40 bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${project.progress ?? 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-slate-700">
                        {project.progress ? `${project.progress}%` : "0%"}
                      </span>
                      <span className="text-sm text-slate-600 ml-2">Due {project.due}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* RIGHT: Deadlines + Activity */}
          <div className="w-full max-w-xs flex flex-col gap-8">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 mb-6">
              <div className="font-bold mb-3 text-slate-900">Upcoming Deadlines</div>
              <div className="text-slate-400">No upcoming deadlines</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6">
              <div className="font-bold mb-3 text-slate-900">Recent Activity</div>
              <ul className="divide-y divide-slate-100">
                {recentActivities.length === 0 ? (
                  <li className="py-4 text-slate-400 text-center italic">No recent activity</li>
                ) : (
                  recentActivities.map(act => (
                    <li key={act.id} className="py-2 flex justify-between text-slate-600">
                      <span>{act.desc}</span>
                      <span className="text-xs text-slate-400">{act.date}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 text-center">
      <div className="text-xs text-slate-500 mb-2">{label}</div>
      <div className="text-3xl font-bold text-slate-900">{value}</div>
    </div>
  );
}
