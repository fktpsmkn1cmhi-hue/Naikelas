import React, { useEffect, useState } from "react";
import { adminService } from "../../services/adminService";
import PixelCard from "../../components/PixelCard";

const STAT_CONFIG = [
    { key: "totalUsers", label: "Total User", variant: "blue" },
    { key: "activeUsers", label: "Aktif (7 hari)", variant: "mint" },
    { key: "totalRuns", label: "Total Agent Runs", variant: "lavender" },
    { key: "approvalRate", label: "Approval Rate", variant: "pink", suffix: "%" },
    { key: "totalQuotaUsed", label: "Kuota AI Terpakai", variant: "cream" },
];

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        adminService
            .getDashboard()
            .then(setStats)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <p className="text-center py-10 text-gray-500">Memuat dashboard...</p>;
    if (error) return <p className="text-center py-10 text-red-500">{error}</p>;

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-[var(--y2k-text,#3a3a5c)]">
                Dashboard Admin
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {STAT_CONFIG.map((s) => (
                    <PixelCard key={s.key} variant={s.variant} padding="md">
                        <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                        <p className="text-2xl font-bold text-[var(--y2k-text,#3a3a5c)]">
                            {stats[s.key] ?? 0}
                            {s.suffix || ""}
                        </p>
                    </PixelCard>
                ))}
            </div>
        </div>
    );
}
