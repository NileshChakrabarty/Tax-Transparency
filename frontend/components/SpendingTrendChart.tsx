'use client';

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { formatCrore } from '@/lib/api';

interface Props {
    yearTotals: { year: number; total: number }[];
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
                <p className="font-semibold mb-1">FY {label}</p>
                <p style={{ color: '#6366f1' }}>Total Budget: {formatCrore(payload[0].value)}</p>
            </div>
        );
    }
    return null;
};

export default function SpendingTrendChart({ yearTotals }: Props) {
    const data = yearTotals.map((y) => ({
        year: y.year,
        total: Math.round(y.total / 1e7),
    }));

    return (
        <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" vertical={false} />
                <XAxis
                    dataKey="year"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}KCr`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#818cf8' }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
}
