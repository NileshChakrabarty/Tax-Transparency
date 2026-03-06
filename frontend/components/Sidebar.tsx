'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    PieChart,
    MapPin,
    Building2,
    FolderOpen,
    Globe,
} from 'lucide-react';

const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Sectors', href: '/sectors', icon: PieChart },
    { label: 'States', href: '/states', icon: Globe },
    { label: 'Cities', href: '/cities', icon: MapPin },
    { label: 'Projects', href: '/projects', icon: FolderOpen },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside
            className="w-64 flex-shrink-0 flex flex-col"
            style={{
                background: 'var(--bg-card)',
                borderRight: '1px solid var(--border)',
                minHeight: '100vh',
            }}
        >
            {/* Logo */}
            <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-3">
                    <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ background: 'var(--accent)' }}
                    >
                        <Building2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <div className="font-bold text-white text-sm leading-tight">Public Money</div>
                        <div className="text-xs" style={{ color: '#6366f1' }}>
                            Tracker · India
                        </div>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-4 space-y-1">
                {navItems.map(({ label, href, icon: Icon }) => {
                    const active = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
                            style={{
                                background: active ? 'var(--accent-glow)' : 'transparent',
                                color: active ? '#818cf8' : '#94a3b8',
                                borderLeft: active ? '2px solid #6366f1' : '2px solid transparent',
                            }}
                        >
                            <Icon className="w-4 h-4 flex-shrink-0" />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t text-xs" style={{ borderColor: 'var(--border)', color: '#475569' }}>
                <p>🇮🇳 India Fiscal Year 2025</p>
                <p className="mt-1">Data: Illustrative prototype</p>
            </div>
        </aside>
    );
}
