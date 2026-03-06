'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchStates, fetchCities, fetchProjects, formatCrore, State, City, Project, STATUS_COLORS, STATUS_LABELS } from '@/lib/api';
import { ChevronRight } from 'lucide-react';

export default function StatesPage() {
    const [states, setStates] = useState<State[]>([]);
    const [selectedState, setSelectedState] = useState<State | null>(null);
    const [cities, setCities] = useState<City[]>([]);
    const [selectedCity, setSelectedCity] = useState<City | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [citiesLoading, setCitiesLoading] = useState(false);
    const [projectsLoading, setProjectsLoading] = useState(false);

    useEffect(() => {
        fetchStates(1)
            .then(setStates)
            .finally(() => setLoading(false));
    }, []);

    const handleStateSelect = async (state: State) => {
        setSelectedState(state);
        setSelectedCity(null);
        setProjects([]);
        setCitiesLoading(true);
        const c = await fetchCities(state.id);
        setCities(c);
        setCitiesLoading(false);
    };

    const handleCitySelect = async (city: City) => {
        setSelectedCity(city);
        setProjectsLoading(true);
        const p = await fetchProjects({ cityId: city.id });
        setProjects(p);
        setProjectsLoading(false);
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    const totalBudget = projects.reduce((s, p) => s + p.budgetedAmount, 0);
    const totalSpent = projects.reduce((s, p) => s + p.spentAmount, 0);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-white">States & Location View</h1>
                <p style={{ color: '#64748b' }} className="mt-1 text-sm">
                    Drill down: India → State → City → Projects
                </p>
            </div>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm" style={{ color: '#64748b' }}>
                <span className="text-white">🇮🇳 India</span>
                {selectedState && <><ChevronRight className="w-4 h-4" /><span className="text-white">{selectedState.name}</span></>}
                {selectedCity && <><ChevronRight className="w-4 h-4" /><span className="text-white">{selectedCity.name}</span></>}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* States list */}
                <div className="card p-4">
                    <h2 className="text-sm font-semibold text-white mb-3 px-2">States</h2>
                    <div className="space-y-1">
                        {states.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => handleStateSelect(s)}
                                className="w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all"
                                style={{
                                    background: selectedState?.id === s.id ? 'rgba(99,102,241,0.15)' : 'transparent',
                                    color: selectedState?.id === s.id ? '#818cf8' : '#94a3b8',
                                    borderLeft: selectedState?.id === s.id ? '2px solid #6366f1' : '2px solid transparent',
                                }}
                            >
                                {s.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Cities list */}
                <div className="card p-4">
                    <h2 className="text-sm font-semibold text-white mb-3 px-2">
                        {selectedState ? `Cities in ${selectedState.name}` : 'Select a state'}
                    </h2>
                    {citiesLoading ? (
                        <div className="flex items-center justify-center h-20">
                            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {cities.map((c) => (
                                <button
                                    key={c.id}
                                    onClick={() => handleCitySelect(c)}
                                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all"
                                    style={{
                                        background: selectedCity?.id === c.id ? 'rgba(99,102,241,0.15)' : 'transparent',
                                        color: selectedCity?.id === c.id ? '#818cf8' : '#94a3b8',
                                        borderLeft: selectedCity?.id === c.id ? '2px solid #6366f1' : '2px solid transparent',
                                    }}
                                >
                                    {c.name}
                                </button>
                            ))}
                            {cities.length === 0 && selectedState && (
                                <p className="text-xs px-3 py-2" style={{ color: '#475569' }}>No cities found.</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Projects summary */}
                <div className="card p-4">
                    <h2 className="text-sm font-semibold text-white mb-3 px-2">
                        {selectedCity ? `Projects in ${selectedCity.name}` : 'Select a city'}
                    </h2>

                    {selectedCity && !projectsLoading && projects.length > 0 && (
                        <div className="mb-4 grid grid-cols-2 gap-2 px-1">
                            <div className="p-3 rounded-lg" style={{ background: 'rgba(99,102,241,0.1)' }}>
                                <p className="text-xs" style={{ color: '#64748b' }}>Total Budget</p>
                                <p className="font-bold text-white text-sm">{formatCrore(totalBudget)}</p>
                            </div>
                            <div className="p-3 rounded-lg" style={{ background: 'rgba(16,185,129,0.1)' }}>
                                <p className="text-xs" style={{ color: '#64748b' }}>Total Spent</p>
                                <p className="font-bold text-white text-sm">{formatCrore(totalSpent)}</p>
                            </div>
                        </div>
                    )}

                    {projectsLoading ? (
                        <div className="flex items-center justify-center h-20">
                            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {projects.map((p) => (
                                <Link
                                    key={p.id}
                                    href={`/projects/${p.id}`}
                                    className="block px-3 py-3 rounded-lg transition-all"
                                    style={{ background: '#0f1117' }}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-xs font-medium text-white leading-tight">{p.name}</p>
                                        <span
                                            className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                                            style={{
                                                background: `${STATUS_COLORS[p.status]}20`,
                                                color: STATUS_COLORS[p.status],
                                            }}
                                        >
                                            {STATUS_LABELS[p.status]}
                                        </span>
                                    </div>
                                    <p className="text-xs mt-1" style={{ color: '#64748b' }}>
                                        {p.department.sector.name} · {formatCrore(p.budgetedAmount)}
                                    </p>
                                </Link>
                            ))}
                            {projects.length === 0 && selectedCity && (
                                <p className="text-xs px-3 py-2" style={{ color: '#475569' }}>No projects found.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
