import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import {
    ComputerIcon,
    FolderIcon,
    DocumentIcon,
    BriefcaseIcon,
    StickyNoteIcon,
    LogoutIcon,
} from "./OfficeIcons";
import Button from "./Button";
import Badge from "./Badge";
import LogoutConfirmModal from "./LogoutConfirmModal";

export default function AppLayout({ children }) {
    const { user, progress, logout } = useApp();
    const navigate = useNavigate();
    const [scrollCompact, setScrollCompact] = useState(false);
    const [manualCompact, setManualCompact] = useState(null); // null | true | false
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    // Portofolio HANYA muncul setelah seluruh 5 level materi selesai DAN lulus uji kompetensi (>= 70%)
    const totalMaterials = (progress.roadmap?.levels?.length || 5) * 4;
    const completedCount = progress.completedMaterialIds.length;
    const allMaterialsDone = totalMaterials > 0 && completedCount >= totalMaterials;
    const passedQuiz = Boolean(progress.validationResult?.passed);
    const portfolioUnlocked = allMaterialsDone && passedQuiz;

    const navItems = [
        { to: "/dashboard", label: "Dashboard", icon: ComputerIcon },
        { to: "/survey", label: "Survei AI", icon: StickyNoteIcon },
        { to: "/roadmap", label: "Roadmap", icon: FolderIcon },
        { to: "/materials", label: "Materi 1–5", icon: DocumentIcon },
        ...(portfolioUnlocked
            ? [{ to: "/portfolio", label: "Portofolio", icon: StickyNoteIcon }]
            : []),
        { to: "/jobs", label: "Lowongan", icon: BriefcaseIcon },
    ];

    // Penyusutan sidebar berbasis threshold scroll yang stabil (kompatibel dengan Lenis).
    // Tidak berkedip saat scroll mikro naik/turun. Reset override manual saat kembali ke atas.
    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY || document.documentElement.scrollTop || 0;
            setScrollCompact(y > 120);
            if (y < 40) {
                setManualCompact(null);
            }
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape" && mobileMenuOpen) {
                setMobileMenuOpen(false);
            }
        };
        const onResize = () => {
            if (window.innerWidth >= 1024) setMobileMenuOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("resize", onResize);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("resize", onResize);
        };
    }, [mobileMenuOpen]);

    const sidebarCompact = manualCompact !== null ? manualCompact : scrollCompact;
    const currentStage = Math.min(7, Math.max(1, progress.unlockedStage));

    const handleToggleSidebar = () => {
        setManualCompact((prev) => {
            const current = prev !== null ? prev : scrollCompact;
            return !current;
        });
    };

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
        <div className="min-h-screen flex flex-col lg:flex-row">
            <LogoutConfirmModal
                open={showLogoutConfirm}
                loading={loggingOut}
                onCancel={() => setShowLogoutConfirm(false)}
                onConfirm={handleConfirmLogout}
            />

            {/* Desktop: SIDEBAR SAJA (tanpa header atas). Menyusut jadi ikon saat di-scroll. */}
            <aside
                aria-label="Navigasi meja kerja"
                data-compact={sidebarCompact ? "true" : "false"}
                className="hero-sidebar hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen shrink-0 z-30 justify-between py-4"
            >
                <div className="space-y-5">
                    <div
                        className={
                            sidebarCompact
                                ? "flex flex-col items-center gap-2 px-2"
                                : "flex items-center justify-between gap-2 px-3"
                        }
                    >
                        <Link
                            to="/dashboard"
                            aria-label="Naikelas — Dashboard"
                            className="hero-nav-item group relative flex items-center gap-2.5 min-h-[44px] rounded-[8px] px-1"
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
                            <div className="hero-sidebar-label leading-tight min-w-0">
                                <div
                                    className="font-pixel text-xl font-bold truncate"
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
                            {sidebarCompact && (
                                <span role="tooltip" className="hero-tooltip">
                                    Naikelas
                                </span>
                            )}
                        </Link>

                        <button
                            type="button"
                            onClick={handleToggleSidebar}
                            aria-label={sidebarCompact ? "Perlebar sidebar" : "Ringkas sidebar"}
                            title={sidebarCompact ? "Perlebar sidebar" : "Ringkas sidebar"}
                            style={{
                                backgroundColor: "var(--ivory-paper)",
                                color: "var(--graphite-secondary)",
                                boxShadow: "0 0 0 1px var(--hairline-default)",
                            }}
                            className="w-8 h-8 rounded-[6px] flex items-center justify-center text-xs font-bold cursor-pointer shrink-0 hover:bg-[var(--manila-folder)]"
                        >
                            {sidebarCompact ? "»" : "«"}
                        </button>
                    </div>

                    <nav
                        className={sidebarCompact ? "space-y-2 px-2" : "space-y-1.5 px-3"}
                        aria-label="Menu utama desktop"
                    >
                        {navItems.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                aria-label={label}
                                className={({ isActive }) =>
                                    `group relative min-h-[44px] rounded-[6px] text-sm font-semibold flex items-center transition-[background-color,color,box-shadow] duration-150 ${
                                        sidebarCompact ? "justify-center px-0" : "gap-2.5 px-3"
                                    } ${isActive ? "hero-nav-item-active" : "hero-nav-item"}`
                                }
                            >
                                <Icon className="w-[18px] h-[18px] shrink-0" />
                                <span className="hero-sidebar-label truncate">{label}</span>
                                {sidebarCompact && (
                                    <span role="tooltip" className="hero-tooltip">
                                        {label}
                                    </span>
                                )}
                            </NavLink>
                        ))}
                    </nav>

                    {!sidebarCompact && (
                        <div className="px-3">
                            <div className="y2k-panel p-3 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span style={{ color: "var(--pencil-tertiary)" }}>
                                        Tahap aktif
                                    </span>
                                    <Badge tone="blue" className="tabular-nums">
                                        {currentStage} / 7
                                    </Badge>
                                </div>
                                <div className="y2k-progress-track">
                                    <div
                                        className="y2k-progress-fill"
                                        style={{
                                            transform: `scaleX(${Math.min(1, currentStage / 7)})`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Profil + Tombol Keluar Kontras Tinggi */}
                <div
                    className={sidebarCompact ? "px-2 pt-3 space-y-2" : "px-3 pt-4 space-y-2.5"}
                    style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                >
                    <Link
                        to="/profile"
                        aria-label="Profil dan jejak kolaborasi"
                        className={`hero-nav-item group relative min-h-[44px] rounded-[8px] flex items-center transition-colors hover:bg-[var(--manila-folder)] ${
                            sidebarCompact ? "justify-center px-0" : "gap-2.5 px-2.5 py-2"
                        }`}
                    >
                        <span
                            style={{
                                backgroundColor: "var(--lemon-pop)",
                                color: "var(--stamp-butter-ink)",
                                boxShadow: "0 0 0 1px var(--stamp-butter-border)",
                            }}
                            className="w-8 h-8 rounded-[6px] flex items-center justify-center font-pixel text-sm font-bold shrink-0"
                        >
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </span>
                        <div className="hero-sidebar-label min-w-0 leading-tight">
                            <div
                                className="text-sm font-semibold truncate"
                                style={{ color: "var(--stapler-ink)" }}
                            >
                                {user?.name || "Profil"}
                            </div>
                            <div
                                className="text-xs truncate"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                Profil & Riwayat
                            </div>
                        </div>
                        {sidebarCompact && (
                            <span role="tooltip" className="hero-tooltip">
                                Profil: {user?.name || "Peserta"}
                            </span>
                        )}
                    </Link>

                    {sidebarCompact ? (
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
                    ) : (
                        <Button
                            variant="danger"
                            size="md"
                            fullWidth
                            className="min-h-[44px]"
                            onClick={() => setShowLogoutConfirm(true)}
                        >
                            <span className="inline-flex items-center gap-2">
                                <LogoutIcon className="w-4 h-4" />
                                <span>Keluar</span>
                            </span>
                        </Button>
                    )}
                </div>
            </aside>

            {/* Mobile: Bar tombol navigasi ringkas (tanpa header berat) */}
            <div
                className="lg:hidden sticky top-0 z-40 px-3 py-2 flex items-center justify-between gap-2"
                style={{
                    backgroundColor: "rgba(245, 237, 214, 0.94)",
                    borderBottom: "1px solid var(--hairline-default)",
                    backdropFilter: "blur(8px)",
                }}
            >
                <div className="flex items-center gap-2 min-w-0">
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(true)}
                        aria-label="Buka menu navigasi"
                        className="flex h-11 w-11 items-center justify-center rounded-[7px] bg-[var(--ivory-paper)] text-[var(--stapler-ink)] shadow-[var(--depth-bevel)] cursor-pointer shrink-0"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <path d="M4 7h16M4 12h16M4 17h16" />
                        </svg>
                    </button>
                    <Link to="/dashboard" className="flex items-center gap-2 min-w-0">
                        <span
                            className="font-pixel text-xl font-bold truncate"
                            style={{ color: "var(--stapler-ink)" }}
                        >
                            Naikelas
                        </span>
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(true)}
                    aria-label="Keluar dari akun"
                    className="y2k-bevel-btn y2k-btn-danger min-h-[44px] px-3 text-xs"
                >
                    <LogoutIcon className="w-4 h-4" />
                    <span>Keluar</span>
                </button>
            </div>

            {/* Mobile Sidebar Drawer */}
            {mobileMenuOpen && (
                <div
                    className="lg:hidden fixed inset-0 z-50 flex"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu navigasi"
                >
                    <div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <aside
                        className="relative z-10 w-64 max-w-[82vw] h-full flex flex-col justify-between py-4 px-3"
                        style={{
                            backgroundColor: "var(--ivory-desk)",
                            borderRight: "2px solid var(--stapler-ink)",
                        }}
                    >
                        <div className="space-y-5">
                            <div className="flex items-center justify-between gap-2 px-1">
                                <span
                                    className="font-pixel text-2xl font-bold"
                                    style={{ color: "var(--stapler-ink)" }}
                                >
                                    Naikelas
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setMobileMenuOpen(false)}
                                    aria-label="Tutup menu"
                                    className="h-10 w-10 rounded-[6px] bg-[var(--ivory-paper)] text-[var(--stapler-ink)] shadow-[var(--depth-bevel)] flex items-center justify-center cursor-pointer"
                                >
                                    ×
                                </button>
                            </div>

                            <nav className="space-y-1.5" aria-label="Menu utama seluler">
                                {navItems.map(({ to, label, icon: Icon }) => (
                                    <NavLink
                                        key={to}
                                        to={to}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={({ isActive }) =>
                                            `min-h-[44px] rounded-[6px] px-3 text-sm font-semibold flex items-center gap-2.5 ${
                                                isActive ? "hero-nav-item-active" : "hero-nav-item"
                                            }`
                                        }
                                    >
                                        <Icon className="w-[18px] h-[18px] shrink-0" />
                                        <span>{label}</span>
                                    </NavLink>
                                ))}
                            </nav>

                            <div className="y2k-panel p-3 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span style={{ color: "var(--pencil-tertiary)" }}>
                                        Tahap aktif
                                    </span>
                                    <Badge tone="blue" className="tabular-nums">
                                        {currentStage} / 7
                                    </Badge>
                                </div>
                                <div className="y2k-progress-track">
                                    <div
                                        className="y2k-progress-fill"
                                        style={{
                                            transform: `scaleX(${Math.min(1, currentStage / 7)})`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div
                            className="space-y-2 pt-3"
                            style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                        >
                            <Link
                                to="/profile"
                                onClick={() => setMobileMenuOpen(false)}
                                className="min-h-[44px] px-2.5 rounded-[8px] flex items-center gap-2.5 hover:bg-[var(--manila-folder)]"
                            >
                                <span
                                    style={{
                                        backgroundColor: "var(--lemon-pop)",
                                        color: "var(--stamp-butter-ink)",
                                    }}
                                    className="w-8 h-8 rounded-[6px] flex items-center justify-center font-pixel text-sm font-bold shrink-0"
                                >
                                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                                </span>
                                <span className="text-sm font-semibold truncate">
                                    {user?.name || "Profil"}
                                </span>
                            </Link>

                            <Button
                                variant="danger"
                                size="md"
                                fullWidth
                                className="min-h-[44px]"
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    setShowLogoutConfirm(true);
                                }}
                            >
                                <span className="inline-flex items-center gap-2">
                                    <LogoutIcon className="w-4 h-4" />
                                    <span>Keluar</span>
                                </span>
                            </Button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Kanvas Kerja Utama */}
            <main className="flex-1 min-w-0 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-7 page-enter">
                {children}
            </main>
        </div>
    );
}
