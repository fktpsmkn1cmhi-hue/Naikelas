import React from "react";
import { NavLink, Outlet } from "react-router-dom";

const NAV_ITEMS = [
    { to: "/admin", label: "Dashboard", end: true },
    { to: "/admin/users", label: "Pengguna" },
    { to: "/admin/jobs", label: "Lowongan" },
    { to: "/admin/modules", label: "Modul" },
    { to: "/admin/video-materials", label: "Video Materi" },
    { to: "/admin/logs", label: "Log Aktivitas" },
    { to: "/admin/export", label: "Export" },
];

export default function AdminLayout() {
    return (
        <div className="min-h-screen bg-[var(--y2k-bg,#f5f0e8)]">
            <header className="bg-[var(--y2k-blue,#6fa3d4)] border-b-2 border-[var(--y2k-border,#4a4a6a)] px-4 py-3">
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <img
                            src="/logo/naikelas-logo-full.jpg"
                            alt="Naikelas"
                            className="h-9 w-auto rounded-[7px] object-contain shadow-sm"
                        />
                        <span className="text-white font-bold text-sm sm:text-base tracking-wide">
                            Admin Panel
                        </span>
                    </div>
                    <NavLink
                        to="/dashboard"
                        className="text-white/80 hover:text-white text-sm underline"
                    >
                        ← Kembali ke App
                    </NavLink>
                </div>
            </header>

            <nav className="bg-white/60 border-b border-[var(--y2k-border,#4a4a6a)]/20 px-4">
                <div className="max-w-6xl mx-auto flex gap-1 overflow-x-auto">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                `px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                                    isActive
                                        ? "border-[var(--y2k-blue,#6fa3d4)] text-[var(--y2k-blue,#6fa3d4)]"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                                }`
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-4 py-6">
                <Outlet />
            </main>
        </div>
    );
}
