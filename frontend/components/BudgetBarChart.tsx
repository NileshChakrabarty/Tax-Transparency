'use client';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { Sector, formatCrore } from '@/lib/api';

interface Props {
    sectors: Sector[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
        return (
            <div
                className="px-4 py-3 rounded-xl text-sm"
                style={{
                    background: '#1e2131',
                    border: '1px solid #2a2d3e',
                    color: '#e2e8f0',
                }}
            >
                <p className="font-semibold mb-2">{label}</p>
                {payload.map((p: any) => (
                    <p key={p.dataKey} style={{ color: p.fill }}>
                        {p.name}: {formatCrore(p.value)}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export default function BudgetBarChart({ sectors }: Props) {
    const data = sectors.map((s) => ({
        name: s.name,
        Budgeted: Math.round(s.budgetedAmount / 1e7),
        Spent: Math.round(s.spentAmount / 1e7),
    }));

    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}Cr`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                <Legend />
                <Bar dataKey="Budgeted" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Spent" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
}
