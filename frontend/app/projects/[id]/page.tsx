'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchProject, formatCrore, Project, STATUS_COLORS, STATUS_LABELS } from '@/lib/api';
import { ArrowLeft, MapPin, Building2, TrendingUp } from 'lucide-react';

function ProgressBar({
    label,
    amount,
    max,
    color,
    pct,
}: {
    label: string;
    amount: number;
    max: number;
    color: string;
    pct: number;
}) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <span className="text-sm font-medium" style={{ color: '#94a3b8' }}>{label}</span>
                <div className="text-right">
                    <span className="text-sm font-bold text-white">{formatCrore(amount)}</span>
                    <span className="text-xs ml-2" style={{ color: '#64748b' }}>({pct.toFixed(1)}%)</span>
                </div>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: '#1e2131' }}>
                <div
                    className="h-3 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(pct, 100)}%`, background: color }}
                />
            </div>
        </div>
    );
}

export default function ProjectDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        fetchProject(Number(id))
            .then(setProject)
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (error || !project) return (
        <div className="flex items-center justify-center h-64">
            <div className="card p-8 text-center">
                <p className="text-2xl mb-3">🔍</p>
                <p className="font-semibold text-white mb-2">Project not found</p>
                <button onClick={() => router.back()} className="text-sm" style={{ color: '#6366f1' }}>← Go back</button>
            </div>
        </div>
    );

    const releasedPct = project.budgetedAmount > 0 ? (project.releasedAmount / project.budgetedAmount) * 100 : 0;
    const spentPct = project.budgetedAmount > 0 ? (project.spentAmount / project.budgetedAmount) * 100 : 0;
    const spentOfReleased = project.releasedAmount > 0 ? (project.spentAmount / project.releasedAmount) * 100 : 0;
    const statusColor = STATUS_COLORS[project.status];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Back */}
            <Link href="/projects" className="inline-flex items-center gap-2 text-sm transition-colors hover:text-indigo-400" style={{ color: '#64748b' }}>
                <ArrowLeft className="w-4 h-4" />
                Back to Projects
            </Link>

            {/* Header card */}
            <div className="card p-8">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                        <span
                            className="text-xs px-3 py-1 rounded-full font-medium mb-3 inline-block"
                            style={{ background: `${statusColor}20`, color: statusColor }}
                        >
                            ● {STATUS_LABELS[project.status]}
                        </span>
                        <h1 className="text-2xl font-bold text-white mt-1">{project.name}</h1>
                    </div>
                </div>

                {/* Meta */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                    <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 flex-shrink-0" style={{ color: '#6366f1' }} />
                        <div>
                            <p className="text-xs" style={{ color: '#64748b' }}>Sector</p>
                            <p className="text-sm font-medium text-white">{project.department.sector.name}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 flex-shrink-0" style={{ color: '#818cf8' }} />
                        <div>
                            <p className="text-xs" style={{ color: '#64748b' }}>Department</p>
                            <p className="text-sm font-medium text-white">{project.department.name}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 flex-shrink-0" style={{ color: '#f59e0b' }} />
                        <div>
                            <p className="text-xs" style={{ color: '#64748b' }}>Location</p>
                            <p className="text-sm font-medium text-white">
                                {project.city.name}, {project.city.state.name}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Budget breakdown */}
            <div className="card p-8">
                <h2 className="text-sm font-semibold text-white mb-6 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" style={{ color: '#6366f1' }} />
                    Budget & Expenditure
                </h2>

                {/* KPI row */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    {[
                        { label: 'Budgeted', amount: project.budgetedAmount, color: '#6366f1' },
                        { label: 'Released', amount: project.releasedAmount, color: '#f59e0b' },
                        { label: 'Spent', amount: project.spentAmount, color: '#10b981' },
                    ].map(({ label, amount, color }) => (
                        <div key={label} className="rounded-xl p-4 text-center" style={{ background: `${color}10`, border: `1px solid ${color}30` }}>
                            <p className="text-xs mb-2" style={{ color: '#64748b' }}>{label}</p>
                            <p className="text-lg font-bold" style={{ color }}>{formatCrore(amount)}</p>
                        </div>
                    ))}
                </div>

                {/* Progress bars */}
                <div className="space-y-6">
                    <ProgressBar
                        label="Released vs Budgeted"
                        amount={project.releasedAmount}
                        max={project.budgetedAmount}
                        color="#f59e0b"
                        pct={releasedPct}
                    />
                    <ProgressBar
                        label="Spent vs Budgeted"
                        amount={project.spentAmount}
                        max={project.budgetedAmount}
                        color="#10b981"
                        pct={spentPct}
                    />
                    <ProgressBar
                        label="Spent vs Released"
                        amount={project.spentAmount}
                        max={project.releasedAmount}
                        color="#6366f1"
                        pct={spentOfReleased}
                    />
                </div>

                {/* Savings row */}
                <div className="mt-6 pt-6 border-t flex items-center justify-between" style={{ borderColor: '#1e2131' }}>
                    <span className="text-sm" style={{ color: '#64748b' }}>Unspent / Savings</span>
                    <span className="text-sm font-semibold" style={{ color: project.budgetedAmount - project.spentAmount > 0 ? '#10b981' : '#ef4444' }}>
                        {formatCrore(project.budgetedAmount - project.spentAmount)}
                    </span>
                </div>
            </div>
        </div>
    );
}
