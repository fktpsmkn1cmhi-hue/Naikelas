import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

/**
 * Route guard khusus admin:
 * - Menunggu proses cek sesi (/auth/me) selesai dulu agar refresh di /admin/* tidak mental ke /login.
 * - Jika belum login, arahkan ke /login dan simpan halaman tujuan.
 * - Jika login tapi role bukan 'admin', arahkan ke /dashboard.
 */
export default function AdminRoute({ children }) {
    const { user, loading } = useApp();
    const location = useLocation();

    if (loading) {
        return (
            <div
                className="min-h-screen flex items-center justify-center px-4"
                role="status"
                aria-live="polite"
            >
                <div
                    className="text-sm font-semibold"
                    style={{ color: "var(--graphite-secondary)" }}
                >
                    Memeriksa sesi admin...
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (user.role !== "admin") {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}
