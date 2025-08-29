import React, { useState, useMemo } from "react";
import { useDataAccess } from '../hooks/useDataAccess';

export default function Analytics({ projects = [], clients = [], activities = [] }) {
  const { getFilteredClients, getFilteredProjects } = useDataAccess();
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [clientFilter, setClientFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('all');

  const filteredClients = getFilteredClients(clients);
  const baseFilteredProjects = getFilteredProjects(projects, clients);

  const analytics = useMemo(() => {
    // Current and last month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = lastMonth === 11 ? currentYear - 1 : currentYear;

    const lastMonthProjects = baseFilteredProjects.filter(p => {
      const d = new Date(p.createdAt || p.updatedAt);
      return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
    });

    // 1. Overall Business Metrics
    const totalRevenue = baseFilteredProjects.reduce(
      (sum, p) => sum + (p.budget || 0),
      0
    );
    const lastPeriodRevenue = lastMonthProjects.reduce(
      (sum, p) => sum + (p.budget || 0),
      0
    );
    const revenueChange = lastPeriodRevenue > 0
      ? ((totalRevenue - lastPeriodRevenue) / lastPeriodRevenue) * 100
      : 0;

    const activeProjects = baseFilteredProjects.filter(
      p => p.status === 'ACTIVE'
    ).length;
    const totalProjects = baseFilteredProjects.length;

    const activeClients = filteredClients.filter(c => c.active).length;
    const inactiveClients = filteredClients.filter(c => !c.active).length;

    // 3. Avg Project Value
    const avgProjectBudget =
      totalProjects > 0 ? totalRevenue / totalProjects : 0;

    // 2. Monthly Revenue Trend
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const mDate = new Date();
      mDate.setMonth(mDate.getMonth() - i);
      const m = mDate.getMonth(),
        y = mDate.getFullYear();
      const monthProjects = baseFilteredProjects.filter(p => {
        const d = new Date(p.createdAt || p.updatedAt);
        return d.getMonth() === m && d.getFullYear() === y;
      });
      monthlyRevenue.push({
        month: mDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        revenue: monthProjects.reduce((s, p) => s + (p.budget || 0), 0)
      });
    }

    // Top Clients by Revenue (top 3)
    const revenueByClient = filteredClients
      .map(client => {
        const clientRevenue = baseFilteredProjects
          .filter(p => String(p.clientId) === String(client.id))
          .reduce((s, p) => s + (p.budget || 0), 0);
        return { name: client.name, revenue: clientRevenue };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 3);

    // Project Status Distribution
    const statusDistribution = {
      PLANNING: baseFilteredProjects.filter(p => p.status === 'PLANNING').length,
      ACTIVE: baseFilteredProjects.filter(p => p.status === 'ACTIVE').length,
      REVIEW: baseFilteredProjects.filter(p => p.status === 'REVIEW').length,
      COMPLETED: baseFilteredProjects.filter(p => p.status === 'COMPLETED').length
    };

    // Team Utilization
    const projectsByOwner = {};
    baseFilteredProjects.forEach(p => {
      if (p.ownerId) {
        projectsByOwner[p.ownerId] = (projectsByOwner[p.ownerId] || 0) + 1;
      }
    });
    const unassignedProjects = baseFilteredProjects.filter(p => !p.ownerId).length;

    // Operational Alerts
    const today = new Date();
    const overdueProjects = baseFilteredProjects.filter(
      p => p.due && new Date(p.due) < today && p.status !== 'COMPLETED'
    );
    const staleProjects = baseFilteredProjects.filter(p => {
      if (!p.updatedAt) return false;
      const days = (today - new Date(p.updatedAt)) / (1000 * 60 * 60 * 24);
      return days > 7 && p.status !== 'COMPLETED';
    });
    const budgetOverruns = baseFilteredProjects.filter(
      p => p.progress > 80 && p.status !== 'COMPLETED'
    );

    return {
      totalRevenue,
      revenueChange,
      activeProjects,
      totalProjects,
      activeClients,
      inactiveClients,
      avgProjectBudget,
      monthlyRevenue,
      revenueByClient,
      statusDistribution,
      avgProgress:
        totalProjects > 0
          ? baseFilteredProjects.reduce((s, p) => s + (p.progress || 0), 0) /
            totalProjects
          : 0,
      projectsByOwner,
      unassignedProjects,
      overdueProjects,
      staleProjects,
      budgetOverruns
    };
  }, [baseFilteredProjects, filteredClients]);

  const formatCurrency = amt =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amt);

  return (
    <div className="p-6">
      {/* Filters */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-medium mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={e =>
                setDateRange(prev => ({
                  ...prev,
                  start: e.target.value
                }))
              }
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={e =>
                setDateRange(prev => ({
                  ...prev,
                  end: e.target.value
                }))
              }
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client
            </label>
            <select
              value={clientFilter}
              onChange={e => setClientFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="all">All Clients</option>
              {filteredClients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Owner
            </label>
            <select
              value={ownerFilter}
              onChange={e => setOwnerFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="all">All Owners</option>
              {Object.keys(analytics.projectsByOwner).map(ownerId => (
                <option key={ownerId} value={ownerId}>
                  Owner {ownerId}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Business Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm font-medium text-gray-600">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(analytics.totalRevenue)}
          </p>
          <p
            className={`text-sm ${
              analytics.revenueChange >= 0
                ? 'text-green-600'
                : 'text-red-600'
            }`}
          >
            {analytics.revenueChange >= 0 ? '↗' : '↘'}{' '}
            {Math.abs(analytics.revenueChange).toFixed(1)}% vs last month
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm font-medium text-gray-600">
            Active Projects
          </p>
          <p className="text-2xl font-bold text-gray-900">
            {analytics.activeProjects}
          </p>
          <p className="text-sm text-gray-500">
            of {analytics.totalProjects} total
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm font-medium text-gray-600">
            Active Clients
          </p>
          <p className="text-2xl font-bold text-gray-900">
            {analytics.activeClients}
          </p>
          <p className="text-sm text-gray-500">
            {analytics.inactiveClients} inactive
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm font-medium text-gray-600">
            Avg Project Value
          </p>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(analytics.avgProjectBudget)}
          </p>
          <p className="text-sm text-gray-500">per project</p>
        </div>
      </div>

      {/* Monthly Revenue Trend & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">
            Monthly Revenue Trend
          </h3>
          <div className="space-y-3">
            {analytics.monthlyRevenue.map(m => (
              <div
                key={m.month}
                className="flex items-center justify-between"
              >
                <span className="text-sm text-gray-600">{m.month}</span>
                <div className="flex items-center flex-1 mx-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${
                          Math.max(
                            5,
                            (m.revenue /
                              Math.max(
                                ...analytics.monthlyRevenue.map(x => x.revenue)
                              )) *
                              100
                          )
                        }%`
                      }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-medium">
                  {formatCurrency(m.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">
            Project Status Distribution
          </h3>
          <div className="space-y-4">
            {Object.entries(analytics.statusDistribution).map(
              ([status, count]) => {
                const colors = {
                  PLANNING: 'bg-gray-500',
                  ACTIVE: 'bg-green-500',
                  REVIEW: 'bg-yellow-500',
                  COMPLETED: 'bg-blue-500'
                };
                const percentage =
                  analytics.totalProjects > 0
                    ? (count / analytics.totalProjects) * 100
                    : 0;
                return (
                  <div
                    key={status}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-3 h-3 rounded-full ${colors[status]} mr-3`}
                      ></div>
                      <span className="text-sm font-medium">
                        {status}
                      </span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </div>

      {/* Team Utilization & Top Clients */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">
            Team Workload
          </h3>
          <div className="space-y-3">
            {Object.entries(analytics.projectsByOwner).map(
              ([ownerId, projectCount]) => (
                <div
                  key={ownerId}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-gray-600">
                    Owner {ownerId}
                  </span>
                  <div className="flex items-center flex-1 mx-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${
                            Math.max(
                              10,
                              (projectCount /
                                Math.max(
                                  ...Object.values(
                                    analytics.projectsByOwner
                                  )
                                )) *
                                100
                            )
                          }%`
                        }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-medium">
                    {projectCount} projects
                  </span>
                </div>
              )
            )}
            {analytics.unassignedProjects > 0 && (
              <div className="text-sm text-red-600 pt-2 border-t">
                ⚠ {analytics.unassignedProjects} unassigned projects
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">
            Top Clients by Revenue
          </h3>
          <div className="space-y-3">
            {analytics.revenueByClient.map((clientObj, idx) => (
              <div
                key={clientObj.name}
                className="flex items-center justify-between"
              >
                <span className="text-sm font-medium">
                  #{idx + 1} {clientObj.name}
                </span>
                <span className="text-sm font-medium">
                  {formatCurrency(clientObj.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operational Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
          <h3 className="text-lg font-semibold mb-2 text-red-700">
            Overdue Projects
          </h3>
          <p className="text-3xl font-bold text-red-600">
            {analytics.overdueProjects.length}
          </p>
          <p className="text-sm text-gray-600">
            projects past due date
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-yellow-500">
          <h3 className="text-lg font-semibold mb-2 text-yellow-700">
            Stale Projects
          </h3>
          <p className="text-3xl font-bold text-yellow-600">
            {analytics.staleProjects.length}
          </p>
          <p className="text-sm text-gray-600">
            no updates in 7+ days
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
          <h3 className="text-lg font-semibold mb-2 text-orange-700">
            At-Risk Projects
          </h3>
          <p className="text-3xl font-bold text-orange-600">
            {analytics.budgetOverruns.length}
          </p>
          <p className="text-sm text-gray-600">
            high progress, not completed
          </p>
        </div>
      </div>
    </div>
  );
}
