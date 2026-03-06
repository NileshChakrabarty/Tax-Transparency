'use client';

import { useState, useEffect } from 'react';
import { fetchSectors, fetchBudgetSummary, formatCrore, Sector, BudgetSummary, SECTOR_COLORS, STATUS_COLORS } from '@/lib/api';

export default function SectorsPage() {
    const [sectors, setSectors] = useState<Sector[]>([]);
    const [summary, setSummary] = useState<BudgetSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([fetchSectors(), fetchBudgetSummary()])
            .then(([s, b]) => { setSectors(s); setSummary(b); })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    const totalBudgeted = sectors.reduce((s, x) => s + x.budgetedAmount, 0);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-white">Sectors</h1>
                <p style={{ color: '#64748b' }} className="mt-1 text-sm">Government spending breakdown by sector</p>
            </div>

            {/* Sector cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sectors.map((s, i) => {
                    const color = SECTOR_COLORS[i % SECTOR_COLORS.length];
                    const pct = totalBudgeted > 0 ? (s.budgetedAmount / totalBudgeted) * 100 : 0;
                    const spentPct = s.budgetedAmount > 0 ? (s.spentAmount / s.budgetedAmount) * 100 : 0;
                    return (
                        <div key={s.id} className="card p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
                                    style={{ background: `${color}20`, color }}>
                                    {s.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">{s.name}</h3>
                                    <p className="text-xs" style={{ color: '#64748b' }}>{s.projectCount} projects</p>
                                </div>
                                <div className="ml-auto text-xs px-2 py-1 rounded-full font-medium"
                                    style={{ background: `${color}20`, color }}>
                                    {pct.toFixed(1)}%
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <div className="flex justify-between text-xs mb-1" style={{ color: '#64748b' }}>
                                        <span>Budget</span>
                                        <span>{formatCrore(s.budgetedAmount)}</span>
                                    </div>
                                    <div className="h-1.5 rounded-full" style={{ background: '#0f1117' }}>
                                        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: color }} />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs mb-1" style={{ color: '#64748b' }}>
                                        <span>Spent ({spentPct.toFixed(0)}%)</span>
                                        <span>{formatCrore(s.spentAmount)}</span>
                                    </div>
                                    <div className="h-1.5 rounded-full" style={{ background: '#0f1117' }}>
                                        <div className="h-1.5 rounded-full" style={{ width: `${Math.min(spentPct, 100)}%`, background: '#10b981' }} />
                                    </div>
                                </div>
                            </div>

                            {/* Year-wise budget mini-table */}
                            {summary && (
                                <div className="mt-4 pt-4 border-t" style={{ borderColor: '#1e2131' }}>
                                    <p className="text-xs font-medium mb-2" style={{ color: '#475569' }}>Annual Budget (₹Cr)</p>
                                    <div className="grid grid-cols-4 gap-1">
                                        {summary.budgets
                                            .filter((b) => b.sectorId === s.id)
                                            .map((b) => (
                                                <div key={b.id} className="text-center">
                                                    <div className="text-xs font-semibold text-white">{formatCrore(b.allocatedAmount)}</div>
                                                    <div className="text-xs" style={{ color: '#475569' }}>{b.year}</div>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
