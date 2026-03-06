'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Sector, SECTOR_COLORS, formatCrore } from '@/lib/api';

interface Props {
    sectors: Sector[];
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
        const d = payload[0].payload;
        return (
            <div
                className="px-4 py-3 rounded-xl text-sm"
                style={{
                    background: '#1e2131',
                    border: '1px solid #2a2d3e',
                    color: '#e2e8f0',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                }}
            >
                <p className="font-semibold mb-1">{d.name}</p>
                <p style={{ color: '#94a3b8' }}>Budgeted: <span className="text-white">{formatCrore(d.budgetedAmount)}</span></p>
                <p style={{ color: '#94a3b8' }}>Spent: <span className="text-white">{formatCrore(d.spentAmount)}</span></p>
                <p style={{ color: '#94a3b8' }}>Projects: <span className="text-white">{d.projectCount}</span></p>
            </div>
        );
    }
    return null;
};

export default function SectorPieChart({ sectors }: Props) {
    const data = sectors.map((s) => ({
        ...s,
        value: s.budgetedAmount,
    }));

    return (
        <ResponsiveContainer width="100%" height={280}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                >
                    {data.map((_, index) => (
                        <Cell
                            key={`cell-${index}`}
                            fill={SECTOR_COLORS[index % SECTOR_COLORS.length]}
                            stroke="transparent"
                        />
                    ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                    formatter={(value) => (
                        <span style={{ color: '#94a3b8', fontSize: 12 }}>{value}</span>
                    )}
                />
            </PieChart>
        </ResponsiveContainer>
    );
}
