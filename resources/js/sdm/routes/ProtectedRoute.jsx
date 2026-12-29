import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

/**
 * Route guard sederhana: arahkan pengguna yang belum login ke halaman /login.
 */
export default function ProtectedRoute({ children }) {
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
                    Memuat sesi...
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}
