import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useApp } from "../context/AppContext";
import {
    ComputerIcon,
    FolderIcon,
    DocumentIcon,
    BriefcaseIcon,
    CheckBadgeIcon,
    LogoutIcon,
} from "./OfficeIcons";
import Button from "./Button";
import LogoutConfirmModal from "./LogoutConfirmModal";

gsap.registerPlugin(ScrollTrigger);

const HERO_NAV_LINKS = [
    { href: "#hero-section", label: "Pembuka", icon: ComputerIcon },
    { href: "#masalah", label: "Mengapa Ini Penting", icon: DocumentIcon },
    { href: "#simulasi", label: "Contoh Jalur", icon: FolderIcon },
    { href: "#lowongan", label: "Mitra Kerja", icon: BriefcaseIcon },
];

export default function HeroSidebar({ heroTriggerSelector = "#hero-section" }) {
    const { user, logout } = useApp();
    const navigate = useNavigate();
    const [isCompact, setIsCompact] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const sidebarRef = useRef(null);

    useGSAP(
        () => {
            const triggerEl = document.querySelector(heroTriggerSelector);
            if (!triggerEl) return;

            const st = ScrollTrigger.create({
                trigger: triggerEl,
                start: "bottom 28%",
                onEnter: () => setIsCompact(true),
                onLeaveBack: () => setIsCompact(false),
            });

            return () => {
                st.kill();
            };
        },
        { scope: sidebarRef, dependencies: [heroTriggerSelector] },
    );

    const handleConfirmLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
            setShowLogoutConfirm(false);
            navigate("/login");
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <>
            <LogoutConfirmModal
                open={showLogoutConfirm}
                loading={loggingOut}
                onCancel={() => setShowLogoutConfirm(false)}
                onConfirm={handleConfirmLogout}
            />

            {/* Desktop Sidebar */}
            <aside
                ref={sidebarRef}
                aria-label="Navigasi beranda"
                data-compact={isCompact ? "true" : "false"}
                className="hero-sidebar hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen shrink-0 z-30 justify-between py-4"
            >
                <div className="space-y-6">
                    <div className={isCompact ? "flex justify-center px-2" : "px-3"}>
                        <a
                            href="#hero-section"
                            aria-label="Naikelas — Kembali ke atas"
                            className="hero-nav-item group relative flex items-center gap-2.5 min-h-[44px] rounded-[8px] px-1.5"
                        >
                            <span
                                style={{
                                    backgroundColor: "var(--cobalt-primary)",
                                    color: "var(--cobalt-on-solid)",
                                    boxShadow: "var(--depth-bevel)",
                                }}
                                className="w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0"
                            >
                                <ComputerIcon className="w-5 h-5" />
                            </span>
                            <div className="hero-sidebar-label min-w-0 leading-tight">
                                <div
                                    className="font-pixel text-lg font-bold truncate"
                                    style={{ color: "var(--stapler-ink)" }}
                                >
                                    Naikelas
                                </div>
                                <div
                                    className="text-xs truncate"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Meja Karier
                                </div>
                            </div>
                            {isCompact && (
                                <span role="tooltip" className="hero-tooltip">
                                    Naikelas
                                </span>
                            )}
                        </a>
                    </div>

                    <nav
                        className={isCompact ? "space-y-1.5 px-2" : "space-y-1 px-3"}
                        aria-label="Bagian halaman"
                    >
                        {HERO_NAV_LINKS.map(({ href, label, icon: Icon }) => (
                            <a
                                key={href}
                                href={href}
                                aria-label={label}
                                className={`hero-nav-item group relative min-h-[44px] rounded-[8px] flex items-center transition-[background-color,color,transform] duration-150 ${
                                    isCompact ? "justify-center px-0" : "gap-2.5 px-3"
                                }`}
                            >
                                <Icon className="w-[18px] h-[18px] shrink-0" />
                                <span className="hero-sidebar-label text-sm font-semibold truncate">
                                    {label}
                                </span>
                                {isCompact && (
                                    <span role="tooltip" className="hero-tooltip">
                                        {label}
                                    </span>
                                )}
                            </a>
                        ))}
                    </nav>
                </div>

                {/* Aksi Bawah Sidebar */}
                <div
                    className={isCompact ? "px-2 pt-3 space-y-2" : "px-3 pt-4 space-y-2"}
                    style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                >
                    {user ? (
                        isCompact ? (
                            <>
                                <Link
                                    to="/dashboard"
                                    aria-label="Buka Dashboard"
                                    style={{
                                        backgroundColor: "var(--cobalt-primary)",
                                        color: "var(--cobalt-on-solid)",
                                        boxShadow: "var(--depth-bevel)",
                                    }}
                                    className="hero-nav-item group relative min-h-[44px] w-full rounded-[8px] flex items-center justify-center"
                                >
                                    <ComputerIcon className="w-[18px] h-[18px]" />
                                    <span role="tooltip" className="hero-tooltip">
                                        Dashboard
                                    </span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setShowLogoutConfirm(true)}
                                    aria-label="Keluar dari akun"
                                    className="y2k-bevel-btn y2k-btn-danger hero-nav-item group relative w-full min-h-[44px] px-0"
                                >
                                    <LogoutIcon className="w-[18px] h-[18px]" />
                                    <span role="tooltip" className="hero-tooltip">
                                        Keluar
                                    </span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/dashboard" className="block">
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        fullWidth
                                        className="min-h-[44px]"
                                    >
                                        Buka Dashboard
                                    </Button>
                                </Link>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    fullWidth
                                    className="min-h-[44px]"
                                    onClick={() => setShowLogoutConfirm(true)}
                                >
                                    <span className="inline-flex items-center gap-1.5">
                                        <LogoutIcon className="w-4 h-4" />
                                        <span>Keluar</span>
                                    </span>
                                </Button>
                            </>
                        )
                    ) : isCompact ? (
                        <>
                            <Link
                                to="/register"
                                aria-label="Daftar Gratis"
                                style={{
                                    backgroundColor: "var(--cobalt-primary)",
                                    color: "var(--cobalt-on-solid)",
                                    boxShadow: "var(--depth-bevel)",
                                }}
                                className="hero-nav-item group relative min-h-[44px] w-full rounded-[8px] flex items-center justify-center"
                            >
                                <CheckBadgeIcon className="w-[18px] h-[18px]" />
                                <span role="tooltip" className="hero-tooltip">
                                    Daftar Gratis
                                </span>
                            </Link>
                            <Link
                                to="/login"
                                aria-label="Masuk"
                                className="hero-nav-item group relative min-h-[44px] w-full rounded-[8px] flex items-center justify-center text-xs font-bold"
                            >
                                <span>In</span>
                                <span role="tooltip" className="hero-tooltip">
                                    Masuk
                                </span>
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link to="/register" className="block">
                                <Button
                                    variant="primary"
                                    size="sm"
                                    fullWidth
                                    className="min-h-[44px]"
                                >
                                    Daftar Gratis
                                </Button>
                            </Link>
                            <Link to="/login" className="block">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    fullWidth
                                    className="min-h-[44px]"
                                >
                                    Masuk
                                </Button>
                            </Link>
                        </>
                    )}
                </div>
            </aside>

            {/* Mobile & Tablet Header */}
            <header
                style={{
                    backgroundColor: "rgba(255, 253, 247, 0.94)",
                    borderBottom: "1px solid var(--hairline-default)",
                }}
                className="lg:hidden sticky top-0 z-30 backdrop-blur-md"
            >
                <div className="px-4 h-16 flex items-center justify-between gap-3">
                    <a href="#hero-section" className="flex items-center gap-2">
                        <span
                            style={{
                                backgroundColor: "var(--cobalt-primary)",
                                color: "var(--cobalt-on-solid)",
                                boxShadow: "var(--depth-bevel)",
                            }}
                            className="w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0"
                        >
                            <ComputerIcon className="w-5 h-5" />
                        </span>
                        <span
                            className="font-pixel text-lg font-bold"
                            style={{ color: "var(--stapler-ink)" }}
                        >
                            Naikelas
                        </span>
                    </a>

                    <div className="flex items-center gap-2">
                        {user ? (
                            <>
                                <Link to="/dashboard">
                                    <Button variant="primary" size="sm" className="min-h-[44px]">
                                        Dashboard
                                    </Button>
                                </Link>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    className="min-h-[44px]"
                                    onClick={() => setShowLogoutConfirm(true)}
                                >
                                    <LogoutIcon className="w-4 h-4" />
                                </Button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="min-h-[44px] px-2 flex items-center text-sm font-semibold"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    Masuk
                                </Link>
                                <Link to="/register">
                                    <Button variant="primary" size="sm" className="min-h-[44px]">
                                        Daftar Gratis
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>
        </>
    );
}
