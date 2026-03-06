'use client';

import { useState, useEffect } from 'react';
import { fetchSectors, fetchBudgetSummary, formatCrore, Sector, BudgetSummary, SECTOR_COLORS } from '@/lib/api';
import SectorPieChart from '@/components/SectorPieChart';
import BudgetBarChart from '@/components/BudgetBarChart';
import SpendingTrendChart from '@/components/SpendingTrendChart';
import { TrendingUp, IndianRupee, Layers, CheckCircle } from 'lucide-react';

export default function DashboardPage() {
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchSectors(), fetchBudgetSummary()])
      .then(([s, b]) => {
        setSectors(s);
        setSummary(b);
      })
      .catch(() => setError('Cannot connect to API. Please start the backend server.'))
      .finally(() => setLoading(false));
  }, []);

  const totalBudgeted = sectors.reduce((s, x) => s + x.budgetedAmount, 0);
  const totalSpent = sectors.reduce((s, x) => s + x.spentAmount, 0);
  const totalProjects = sectors.reduce((s, x) => s + x.projectCount, 0);
  const utilizationPct = totalBudgeted > 0 ? ((totalSpent / totalBudgeted) * 100).toFixed(1) : '0';

  const kpis = [
    {
      label: 'Total Project Budget',
      value: formatCrore(totalBudgeted),
      icon: IndianRupee,
      color: '#6366f1',
      sub: 'Across all sectors',
    },
    {
      label: 'Total Spent',
      value: formatCrore(totalSpent),
      icon: TrendingUp,
      color: '#10b981',
      sub: `${utilizationPct}% utilization`,
    },
    {
      label: 'Total Sectors',
      value: sectors.length.toString(),
      icon: Layers,
      color: '#f59e0b',
      sub: 'Tracked sectors',
    },
    {
      label: 'Active Projects',
      value: totalProjects.toString(),
      icon: CheckCircle,
      color: '#3b82f6',
      sub: 'Across India',
    },
  ];

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const topSectors = [...sectors].sort((a, b) => b.budgetedAmount - a.budgetedAmount).slice(0, 5);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Public Spending Dashboard</h1>
        <p style={{ color: '#64748b' }} className="mt-1 text-sm">
          🇮🇳 India · Fiscal Year 2025 · All figures in Indian Rupees
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color, sub }) => (
          <div key={label} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-medium" style={{ color: '#64748b' }}>{label}</p>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: `${color}20` }}
              >
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
            </div>
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-xs mt-1" style={{ color: '#64748b' }}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-white mb-1">Sector Budget Distribution</h2>
          <p className="text-xs mb-4" style={{ color: '#64748b' }}>Budget allocation by sector</p>
          <SectorPieChart sectors={sectors} />
        </div>
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-white mb-1">Budget vs Spent by Sector</h2>
          <p className="text-xs mb-4" style={{ color: '#64748b' }}>Comparing allocated vs actual spending</p>
          <BudgetBarChart sectors={sectors} />
        </div>
      </div>

      {/* Trend + Top Sectors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold text-white mb-1">Yearly Budget Trend</h2>
          <p className="text-xs mb-4" style={{ color: '#64748b' }}>Total annual budget allocation 2022–2025</p>
          {summary && <SpendingTrendChart yearTotals={summary.yearTotals} />}
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-semibold text-white mb-4">Top Funded Sectors</h2>
          <div className="space-y-3">
            {topSectors.map((s, i) => {
              const pct = totalBudgeted > 0 ? (s.budgetedAmount / totalBudgeted) * 100 : 0;
              const color = SECTOR_COLORS[i % SECTOR_COLORS.length];
              return (
                <div key={s.id}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium" style={{ color: '#94a3b8' }}>{s.name}</span>
                    <span className="text-xs" style={{ color: '#64748b' }}>{pct.toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: '#1e2131' }}>
                    <div
                      className="h-1.5 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: '#475569' }}>{formatCrore(s.budgetedAmount)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p style={{ color: '#64748b' }} className="text-sm">Loading dashboard...</p>
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-64">
      <div
        className="card p-8 text-center max-w-md"
        style={{ borderColor: '#ef4444' }}
      >
        <p className="text-2xl mb-3">⚠️</p>
        <p className="font-semibold text-white mb-2">API Connection Error</p>
        <p className="text-sm" style={{ color: '#94a3b8' }}>{message}</p>
        <div className="mt-4 text-xs font-mono p-3 rounded-lg text-left" style={{ background: '#0f1117', color: '#64748b' }}>
          cd backend && npm run dev
        </div>
      </div>
    </div>
  );
}
