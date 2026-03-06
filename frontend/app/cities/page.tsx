'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchStates, fetchCities, formatCrore, State, City } from '@/lib/api';
import { MapPin } from 'lucide-react';

export default function CitiesPage() {
    const [states, setStates] = useState<State[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [selectedState, setSelectedState] = useState<number | ''>('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchStates(1).then(setStates);
    }, []);

    useEffect(() => {
        if (!selectedState) { setCities([]); return; }
        setLoading(true);
        fetchCities(Number(selectedState)).then(setCities).finally(() => setLoading(false));
    }, [selectedState]);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-white">Cities</h1>
                <p style={{ color: '#64748b' }} className="mt-1 text-sm">Browse cities by state</p>
            </div>

            {/* State filter */}
            <div className="card p-5">
                <label className="block text-xs font-medium mb-2" style={{ color: '#94a3b8' }}>Filter by State</label>
                <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value as any)}
                    className="w-full md:w-64 px-3 py-2 rounded-lg text-sm outline-none"
                    style={{ background: '#0f1117', border: '1px solid #2a2d3e', color: '#e2e8f0' }}
                >
                    <option value="">All States (India)</option>
                    {states.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cities.map((c) => (
                        <Link
                            key={c.id}
                            href={`/states?cityId=${c.id}`}
                            className="card p-5 flex items-center gap-4 hover:scale-[1.01] transition-transform"
                        >
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}>
                                <MapPin className="w-5 h-5" style={{ color: '#818cf8' }} />
                            </div>
                            <div>
                                <p className="font-semibold text-white text-sm">{c.name}</p>
                                <p className="text-xs" style={{ color: '#64748b' }}>{c.state.name}, India</p>
                            </div>
                        </Link>
                    ))}
                    {cities.length === 0 && !loading && (
                        <div className="card p-8 text-center col-span-3">
                            <p style={{ color: '#64748b' }} className="text-sm">Select a state to see cities.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
