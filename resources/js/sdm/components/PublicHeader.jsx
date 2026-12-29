import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { ComputerIcon, LogoutIcon } from "./OfficeIcons";
import LogoutConfirmModal from "./LogoutConfirmModal";

const PUBLIC_LINKS = [
    { hash: "#hero-section", label: "Beranda" },
    { hash: "#tentang", label: "Tentang" },
    { hash: "#cara-kerja", label: "Cara Kerja" },
];

export default function PublicHeader() {
    const { user, logout } = useApp();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth >= 1024) setMenuOpen(false);
        };
        const onKeyDown = (event) => {
            if (event.key === "Escape" && menuOpen) {
                setMenuOpen(false);
            }
        };
        window.addEventListener("resize", onResize);
        window.addEventListener("keydown", onKeyDown);
        return () => {
            window.removeEventListener("resize", onResize);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [menuOpen]);

    const handleSectionLink = (event, hash) => {
        setMenuOpen(false);
        if (location.pathname === "/") {
            event.preventDefault();
            const targetId = hash.replace("#", "");
            const el = document.getElementById(targetId);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }
    };

    const handleConfirmLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
            setShowLogoutConfirm(false);
            navigate("/");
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

            <header
                style={{
                    backgroundColor: "rgba(255, 255, 255, 0.94)",
                    borderBottom: "1px solid var(--hairline-default)",
                }}
                className="sticky top-0 z-40 backdrop-blur-md"
            >
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                    <Link
                        to="/"
                        onClick={(e) => handleSectionLink(e, "#hero-section")}
                        className="flex min-w-0 items-center gap-2.5 min-h-[44px]"
                        aria-label="Naikelas — Beranda"
                    >
                        <span
                            style={{
                                backgroundColor: "var(--cobalt-primary)",
                                color: "var(--cobalt-on-solid)",
                                boxShadow: "var(--depth-bevel)",
                            }}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px]"
                        >
                            <ComputerIcon className="h-5 w-5" />
                        </span>
                        <span
                            className="truncate font-pixel text-2xl leading-none"
                            style={{ color: "var(--stapler-ink)" }}
                        >
                            Naikelas
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi publik">
                        {PUBLIC_LINKS.map((link) => (
                            <Link
                                key={link.hash}
                                to={`/${link.hash}`}
                                onClick={(e) => handleSectionLink(e, link.hash)}
                                className="min-h-[40px] inline-flex items-center rounded-[6px] px-3.5 text-sm font-semibold text-[var(--graphite-secondary)] transition-colors hover:bg-[var(--manila-folder)] hover:text-[var(--stapler-ink)]"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2 shrink-0">
                        {user ? (
                            <>
                                <Link
                                    to="/dashboard"
                                    className="y2k-bevel-btn y2k-btn-primary hidden sm:inline-flex min-h-[44px] px-4 text-sm"
                                >
                                    <ComputerIcon className="h-4 w-4" />
                                    <span>Dashboard</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setShowLogoutConfirm(true)}
                                    aria-label="Keluar dari akun"
                                    title="Keluar"
                                    className="y2k-bevel-btn y2k-btn-danger flex h-11 w-11 items-center justify-center px-0"
                                >
                                    <LogoutIcon className="h-4 w-4" />
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/login"
                                className="y2k-bevel-btn y2k-btn-primary inline-flex min-h-[44px] px-5 text-sm"
                            >
                                Masuk
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            aria-expanded={menuOpen}
                            aria-controls="public-mobile-menu"
                            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                            className="flex h-11 w-11 items-center justify-center rounded-[6px] bg-[var(--ivory-paper)] text-[var(--stapler-ink)] shadow-[var(--depth-bevel)] lg:hidden cursor-pointer"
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
                                {menuOpen ? (
                                    <path d="M6 6L18 18M18 6L6 18" />
                                ) : (
                                    <path d="M4 7h16M4 12h16M4 17h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {menuOpen && (
                    <div
                        id="public-mobile-menu"
                        style={{
                            borderTop: "1px solid var(--hairline-default)",
                            backgroundColor: "var(--ivory-paper)",
                        }}
                        className="px-4 pb-4 pt-2 lg:hidden"
                    >
                        <nav className="flex flex-col gap-1" aria-label="Navigasi publik seluler">
                            {PUBLIC_LINKS.map((link) => (
                                <Link
                                    key={link.hash}
                                    to={`/${link.hash}`}
                                    onClick={(e) => handleSectionLink(e, link.hash)}
                                    className="min-h-[44px] flex items-center rounded-[6px] px-3 text-sm font-semibold text-[var(--graphite-secondary)] hover:bg-[var(--manila-folder)] hover:text-[var(--stapler-ink)]"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            {user ? (
                                <Link
                                    to="/dashboard"
                                    onClick={() => setMenuOpen(false)}
                                    className="y2k-bevel-btn y2k-btn-primary mt-1 min-h-[44px] w-full text-sm"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <Link
                                    to="/login"
                                    onClick={() => setMenuOpen(false)}
                                    className="y2k-bevel-btn y2k-btn-primary mt-1 min-h-[44px] w-full text-sm"
                                >
                                    Masuk
                                </Link>
                            )}
                        </nav>
                    </div>
                )}
            </header>
        </>
    );
}
