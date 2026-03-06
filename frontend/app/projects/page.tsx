'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { fetchProjects, fetchSectors, formatCrore, Project, Sector, STATUS_COLORS, STATUS_LABELS } from '@/lib/api';
import { Search, Filter } from 'lucide-react';

const STATUS_OPTIONS = ['', 'planned', 'ongoing', 'completed', 'delayed'];

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [sectors, setSectors] = useState<Sector[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sectorFilter, setSectorFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const load = useCallback(() => {
        setLoading(true);
        fetchProjects({
            search: search || undefined,
            sectorId: sectorFilter ? Number(sectorFilter) : undefined,
            status: statusFilter || undefined,
        })
            .then(setProjects)
            .finally(() => setLoading(false));
    }, [search, sectorFilter, statusFilter]);

    useEffect(() => { fetchSectors().then(setSectors); }, []);
    useEffect(() => { load(); }, [load]);

    const totalBudget = projects.reduce((s, p) => s + p.budgetedAmount, 0);
    const totalSpent = projects.reduce((s, p) => s + p.spentAmount, 0);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-white">Projects</h1>
                <p style={{ color: '#64748b' }} className="mt-1 text-sm">All funded government projects across India</p>
            </div>

            {/* Filters */}
            <div className="card p-5">
                <div className="flex flex-wrap gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#475569' }} />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none"
                            style={{ background: '#0f1117', border: '1px solid #2a2d3e', color: '#e2e8f0' }}
                        />
                    </div>
                    <select
                        value={sectorFilter}
                        onChange={(e) => setSectorFilter(e.target.value)}
                        className="px-3 py-2 rounded-lg text-sm outline-none"
                        style={{ background: '#0f1117', border: '1px solid #2a2d3e', color: '#e2e8f0' }}
                    >
                        <option value="">All Sectors</option>
                        {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 rounded-lg text-sm outline-none"
                        style={{ background: '#0f1117', border: '1px solid #2a2d3e', color: '#e2e8f0' }}
                    >
                        <option value="">All Statuses</option>
                        {STATUS_OPTIONS.filter(Boolean).map((s) => (
                            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Summary row */}
            {!loading && (
                <div className="flex items-center gap-6 text-sm" style={{ color: '#64748b' }}>
                    <span><strong className="text-white">{projects.length}</strong> projects found</span>
                    <span>Total Budget: <strong className="text-white">{formatCrore(totalBudget)}</strong></span>
                    <span>Total Spent: <strong className="text-white">{formatCrore(totalSpent)}</strong></span>
                </div>
            )}

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr style={{ borderBottom: '1px solid #2a2d3e' }}>
                                    {['Project', 'Sector', 'Location', 'Budget', 'Spent', 'Status'].map((h) => (
                                        <th key={h} className="text-left px-5 py-3 text-xs font-medium" style={{ color: '#475569' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {projects.map((p) => {
                                    const spentPct = p.budgetedAmount > 0 ? (p.spentAmount / p.budgetedAmount) * 100 : 0;
                                    return (
                                        <tr
                                            key={p.id}
                                            style={{ borderBottom: '1px solid #1e2131' }}
                                            className="hover:bg-[#1e2131] transition-colors"
                                        >
                                            <td className="px-5 py-3">
                                                <Link
                                                    href={`/projects/${p.id}`}
                                                    className="font-medium hover:text-indigo-400 transition-colors"
                                                    style={{ color: '#e2e8f0' }}
                                                >
                                                    {p.name}
                                                </Link>
                                            </td>
                                            <td className="px-5 py-3" style={{ color: '#94a3b8' }}>{p.department.sector.name}</td>
                                            <td className="px-5 py-3" style={{ color: '#94a3b8' }}>
                                                {p.city.name}, {p.city.state.name}
                                            </td>
                                            <td className="px-5 py-3 font-medium text-white">{formatCrore(p.budgetedAmount)}</td>
                                            <td className="px-5 py-3">
                                                <div>
                                                    <span style={{ color: '#10b981' }}>{formatCrore(p.spentAmount)}</span>
                                                    <div className="mt-1 h-1 w-20 rounded-full" style={{ background: '#1e2131' }}>
                                                        <div
                                                            className="h-1 rounded-full"
                                                            style={{ width: `${Math.min(spentPct, 100)}%`, background: '#10b981' }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3">
                                                <span
                                                    className="text-xs px-2.5 py-1 rounded-full font-medium"
                                                    style={{
                                                        background: `${STATUS_COLORS[p.status]}20`,
                                                        color: STATUS_COLORS[p.status],
                                                    }}
                                                >
                                                    {STATUS_LABELS[p.status]}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {projects.length === 0 && (
                            <div className="py-12 text-center" style={{ color: '#475569' }}>
                                No projects match your filters.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
