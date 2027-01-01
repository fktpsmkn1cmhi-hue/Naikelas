import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useApp } from "../../context/AppContext";
import { MOCK_VENDORS_AND_JOBS } from "../../mocks/mockData";
import Button from "../Button";
import Badge from "../Badge";
import Mascot from "../Mascot";
import { CheckBadgeIcon, LockIcon } from "../OfficeIcons";

/* --------------------------------------------------------------------------
   Data & helper bersama ruang kantor
   -------------------------------------------------------------------------- */

export const INITIAL_TASKS = [
    {
        id: "task-1",
        title: "Selesaikan materi Level 1",
        detail: "Baca artikel ringkas, tonton contoh praktik, dan kerjakan latihan kantor.",
        tag: "Belajar",
        time: "15 mnt",
        status: "active",
    },
    {
        id: "task-2",
        title: "Tinjau roadmap 5 level",
        detail: "Pastikan estimasi durasi dan target mingguan sesuai jadwalmu.",
        tag: "Roadmap",
        time: "5 mnt",
        status: "active",
    },
    {
        id: "task-3",
        title: "Cek pesan lowongan",
        detail: "Lihat contoh lowongan dan nama vendor yang cocok dengan bidangmu.",
        tag: "Karier",
        time: "10 mnt",
        status: "active",
    },
];

const QUICK_REPLIES = [
    "Ringkasan roadmap",
    "Cara lulus uji",
    "Lowongan cocok",
    "Portofolio kapan dibuka?",
];

export function getLevelState(levels, completedIds, unlockedStage, index) {
    const level = levels[index];
    if (!level) return "locked";
    const doneInLevel = completedIds.filter((id) => id.startsWith(`${level.id}-`)).length;
    if (doneInLevel >= 4) return "done";
    if (index === 0) return unlockedStage >= 3 ? "current" : "locked";
    const prev = levels[index - 1];
    const prevDone = completedIds.filter((id) => id.startsWith(`${prev.id}-`)).length;
    return prevDone >= 4 ? "current" : "locked";
}

export function countFullLevels(levels, completedIds) {
    return levels.filter(
        (level) => completedIds.filter((id) => id.startsWith(`${level.id}-`)).length >= 4,
    ).length;
}

/* --------------------------------------------------------------------------
   Ikon kecil
   -------------------------------------------------------------------------- */

function XIcon({ className = "h-5 w-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M6 6L18 18M18 6L6 18" />
        </svg>
    );
}

function EnvelopeIcon({ className = "h-5 w-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <rect x="3" y="5.5" width="18" height="13" rx="2" />
            <path d="M4 7l8 6 8-6" />
        </svg>
    );
}

export function ChatIcon({ className = "h-5 w-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.4-3.9-1.1L3 20l1.2-5.2A8.5 8.5 0 1 1 21 11.5Z" />
            <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
        </svg>
    );
}

export function TrophyIcon({ className = "h-5 w-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
            <path d="M8 6H4.5A2.5 2.5 0 0 0 7 11M16 6h3.5A2.5 2.5 0 0 1 17 11" />
            <path d="M12 13v4M8 21h8M12 17v4" />
        </svg>
    );
}

/* Tanaman yang tumbuh sesuai jumlah level selesai (0–5). Bisa disisipkan di SVG lain lewat x/y. */
export function GrowingPlantSvg({ fullLevels = 0, width = 120, height = 100, x, y }) {
    const level = Math.max(0, Math.min(5, fullLevels));
    return (
        <svg viewBox="0 0 100 96" width={width} height={height} x={x} y={y} aria-hidden="true">
            <path
                d="M30 66h40l-5 24H35l-5-24Z"
                fill="#f26b1d"
                stroke="#241d18"
                strokeWidth="2.8"
                strokeLinejoin="round"
            />
            <rect
                x="26"
                y="60"
                width="48"
                height="8"
                rx="3"
                fill="#ff8d47"
                stroke="#241d18"
                strokeWidth="2.8"
            />
            <line
                x1="50"
                y1="60"
                x2="50"
                y2={Math.max(18, 50 - level * 6)}
                stroke="#0c4a32"
                strokeWidth="3.5"
                strokeLinecap="round"
            />
            <ellipse
                cx="43"
                cy="50"
                rx="8"
                ry="5"
                fill="#14b87a"
                stroke="#241d18"
                strokeWidth="2"
                transform="rotate(-24 43 50)"
            />
            {level >= 1 && (
                <ellipse
                    cx="58"
                    cy="48"
                    rx="9"
                    ry="5"
                    fill="#14b87a"
                    stroke="#241d18"
                    strokeWidth="2"
                    transform="rotate(24 58 48)"
                />
            )}
            {level >= 2 && (
                <ellipse
                    cx="40"
                    cy="39"
                    rx="10"
                    ry="5.5"
                    fill="#1ad18d"
                    stroke="#241d18"
                    strokeWidth="2"
                    transform="rotate(-28 40 39)"
                />
            )}
            {level >= 3 && (
                <ellipse
                    cx="60"
                    cy="37"
                    rx="10"
                    ry="5.5"
                    fill="#1ad18d"
                    stroke="#241d18"
                    strokeWidth="2"
                    transform="rotate(28 60 37)"
                />
            )}
            {level >= 4 && (
                <ellipse
                    cx="44"
                    cy="27"
                    rx="9"
                    ry="5"
                    fill="#14b87a"
                    stroke="#241d18"
                    strokeWidth="2"
                    transform="rotate(-18 44 27)"
                />
            )}
            {level >= 5 && (
                <g>
                    <ellipse
                        cx="57"
                        cy="26"
                        rx="9"
                        ry="5"
                        fill="#14b87a"
                        stroke="#241d18"
                        strokeWidth="2"
                        transform="rotate(18 57 26)"
                    />
                    <circle cx="50" cy="14" r="6" fill="#ffe14d" stroke="#241d18" strokeWidth="2" />
                    <circle cx="50" cy="14" r="2.2" fill="#f26b1d" />
                </g>
            )}
        </svg>
    );
}

/* --------------------------------------------------------------------------
   Kerangka modal panel (tutup lewat X, Esc, atau klik latar)
   -------------------------------------------------------------------------- */

export function OfficePanel({ open, onClose, title, icon, children, width = "max-w-3xl" }) {
    const panelRef = useRef(null);
    const reduce = useReducedMotion();

    useEffect(() => {
        if (!open) return undefined;
        const previous = document.activeElement;
        const onKey = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose();
            }
        };
        document.addEventListener("keydown", onKey);
        const timer = setTimeout(() => {
            panelRef.current
                ?.querySelector(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
                )
                ?.focus();
        }, 40);
        return () => {
            clearTimeout(timer);
            document.removeEventListener("keydown", onKey);
            if (previous && typeof previous.focus === "function") previous.focus();
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="office-modal-backdrop"
            data-lenis-prevent
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <motion.div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: reduce ? 0.1 : 0.22, ease: [0.23, 1, 0.32, 1] },
                }}
                exit={
                    reduce
                        ? { opacity: 0 }
                        : {
                              opacity: 0,
                              y: 6,
                              scale: 0.99,
                              transition: {
                                  duration: reduce ? 0.08 : 0.14,
                                  ease: [0.23, 1, 0.32, 1],
                              },
                          }
                }
                className={`office-panel ${width}`}
            >
                <div className="office-panel-head">
                    <div className="flex min-w-0 items-center gap-2">
                        {icon}
                        <h2 className="font-pixel text-xl m-0 truncate">{title}</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup panel"
                        className="office-close"
                    >
                        <XIcon />
                    </button>
                </div>
                <div className="office-panel-body">{children}</div>
            </motion.div>
        </div>
    );
}

/* --------------------------------------------------------------------------
   Panel: Komputer (Materi)
   -------------------------------------------------------------------------- */

export function MaterialsPanel({ progress, onClose, onOpenMaterials }) {
    const levels = progress.roadmap?.levels || [];
    const totalItems = (levels.length || 5) * 4;
    const completed = progress.completedMaterialIds.length;
    const percent = totalItems ? Math.round((completed / totalItems) * 100) : 0;

    return (
        <div className="space-y-4">
            <div className="office-stat-row">
                <div>
                    <div
                        className="text-xs font-semibold"
                        style={{ color: "var(--pencil-tertiary)" }}
                    >
                        Progres materi 5 level
                    </div>
                    <div
                        className="font-pixel text-3xl tabular-nums"
                        style={{ color: "var(--stapler-ink)" }}
                    >
                        {completed}
                        <span className="text-sm opacity-60"> / {totalItems}</span>
                    </div>
                </div>
                <Badge tone="blue" className="tabular-nums">
                    {percent}% selesai
                </Badge>
            </div>
            <div className="y2k-progress-track">
                <div
                    className="y2k-progress-fill"
                    style={{ transform: `scaleX(${completed / totalItems || 0})` }}
                />
            </div>

            {levels.length === 0 ? (
                <div className="office-empty office-empty-small">
                    <Mascot mood="thinking" size={60} />
                    <div className="font-pixel text-xl">Belum ada materi</div>
                    <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                        Selesaikan Survei AI terlebih dahulu agar materi 5 level disusun otomatis.
                    </p>
                </div>
            ) : (
                <div className="office-level-list">
                    {levels.map((level, index) => {
                        const state = getLevelState(
                            levels,
                            progress.completedMaterialIds,
                            progress.unlockedStage,
                            index,
                        );
                        const doneInLevel = progress.completedMaterialIds.filter((id) =>
                            id.startsWith(`${level.id}-`),
                        ).length;
                        return (
                            <div key={level.id} className={`office-level-row is-${state}`}>
                                <span className="office-level-num">{level.level}</span>
                                <div className="min-w-0 flex-1">
                                    <div className="text-sm font-semibold">{level.title}</div>
                                    <div
                                        className="text-xs tabular-nums"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        {doneInLevel} / 4 item, {level.duration}
                                    </div>
                                </div>
                                {state === "done" ? (
                                    <Badge tone="mint">
                                        <CheckBadgeIcon className="h-3.5 w-3.5" /> Selesai
                                    </Badge>
                                ) : state === "current" ? (
                                    <Button variant="primary" size="sm" onClick={onOpenMaterials}>
                                        Buka
                                    </Button>
                                ) : (
                                    <span className="office-lock">
                                        <LockIcon className="h-3.5 w-3.5" /> Terkunci
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="office-panel-actions">
                <Button variant="ghost" onClick={onClose}>
                    Tutup
                </Button>
                <Button variant="primary" onClick={onOpenMaterials}>
                    Buka halaman materi
                </Button>
            </div>
        </div>
    );
}

/* --------------------------------------------------------------------------
   Panel: Folder (Profil, Hasil Survei, Portofolio bila terbuka)
   -------------------------------------------------------------------------- */

export function FolderPanel({ progress, user, portfolioUnlocked, onClose, onNavigate }) {
    const reduce = useReducedMotion();
    const [tab, setTab] = useState("profil");
    const levels = progress.roadmap?.levels || [];
    const totalItems = (levels.length || 5) * 4;
    const completed = progress.completedMaterialIds.length;
    const items = progress.portfolioItems || [];
    const exercises = Object.values(progress.exerciseNotes || {});

    const tabs = [
        { id: "profil", label: "Profil" },
        { id: "survei", label: "Hasil Survei" },
        ...(portfolioUnlocked ? [{ id: "portfolio", label: "Portofolio" }] : []),
    ];

    const go = (path) => {
        onClose();
        onNavigate(path);
    };

    return (
        <div className="folder-stage">
            <motion.div
                className="folder-cover-back"
                aria-hidden="true"
                initial={reduce ? false : { rotateX: 45, opacity: 0.7 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.25, ease: [0.23, 1, 0.32, 1] }}
            />

            <motion.div
                className="folder-paper"
                initial={reduce ? false : { y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
            >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div
                            className="text-xs font-semibold"
                            style={{ color: "var(--pencil-tertiary)" }}
                        >
                            folder_berkas.doc
                        </div>
                        <h3 className="font-pixel text-2xl m-0">Berkas Pribadi</h3>
                    </div>
                    <Badge tone={portfolioUnlocked ? "mint" : "neutral"}>
                        {portfolioUnlocked ? "Portofolio aktif" : "Dalam proses"}
                    </Badge>
                </div>

                <div className="office-tabs" role="tablist" aria-label="Isi folder">
                    {tabs.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={tab === item.id}
                            onClick={() => setTab(item.id)}
                            className="office-tab"
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {!portfolioUnlocked && (
                    <p className="text-xs mt-2.5 mb-0" style={{ color: "var(--pencil-tertiary)" }}>
                        Tab Portofolio akan muncul otomatis setelah 5 level materi selesai dan uji
                        kompetensi lulus (minimal 70%).
                    </p>
                )}

                <div className="mt-4" role="tabpanel">
                    {tab === "profil" && (
                        <div className="space-y-3">
                            <div className="office-person">
                                <span className="office-avatar" aria-hidden="true">
                                    {user?.name?.charAt(0)?.toUpperCase() || "N"}
                                </span>
                                <div>
                                    <div className="font-pixel text-xl">
                                        {user?.name || "Peserta Naikelas"}
                                    </div>
                                    <div
                                        className="text-xs"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        {user?.email || "Belum ada email"}
                                    </div>
                                </div>
                            </div>
                            <div className="office-grid-2">
                                <div className="office-mini">
                                    <div
                                        className="text-xs"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        Target karier
                                    </div>
                                    <div className="text-sm font-semibold">
                                        {progress.roadmap?.careerGoal || "Belum menetapkan target"}
                                    </div>
                                </div>
                                <div className="office-mini">
                                    <div
                                        className="text-xs"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        Jalur belajar
                                    </div>
                                    <div className="text-sm font-semibold">
                                        {progress.roadmap?.trackName || "Belum ada roadmap"}
                                    </div>
                                </div>
                                <div className="office-mini">
                                    <div
                                        className="text-xs"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        Progres materi
                                    </div>
                                    <div className="text-sm font-semibold tabular-nums">
                                        {completed} / {totalItems} item
                                    </div>
                                </div>
                                <div className="office-mini">
                                    <div
                                        className="text-xs"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        Hasil uji
                                    </div>
                                    <div className="text-sm font-semibold tabular-nums">
                                        {progress.validationResult
                                            ? `${progress.validationResult.score}% (${progress.validationResult.passed ? "Lulus" : "Ulang"})`
                                            : "Belum dikerjakan"}
                                    </div>
                                </div>
                            </div>
                            <div className="office-panel-actions">
                                <Button variant="ghost" size="sm" onClick={() => go("/profile")}>
                                    Profil lengkap
                                </Button>
                                <Button variant="primary" size="sm" onClick={() => go("/roadmap")}>
                                    Lihat roadmap
                                </Button>
                            </div>
                        </div>
                    )}

                    {tab === "survei" && (
                        <div className="space-y-3">
                            {progress.surveyAnswers ? (
                                <>
                                    <div className="office-grid-2">
                                        <div className="office-mini">
                                            <div
                                                className="text-xs"
                                                style={{ color: "var(--pencil-tertiary)" }}
                                            >
                                                Bidang terpilih
                                            </div>
                                            <div className="text-sm font-semibold">
                                                {progress.roadmap?.trackName ||
                                                    "Web & Aplikasi Digital"}
                                            </div>
                                        </div>
                                        <div className="office-mini">
                                            <div
                                                className="text-xs"
                                                style={{ color: "var(--pencil-tertiary)" }}
                                            >
                                                Target posisi
                                            </div>
                                            <div className="text-sm font-semibold">
                                                {progress.roadmap?.careerGoal || "Belum diisi"}
                                            </div>
                                        </div>
                                        <div className="office-mini">
                                            <div
                                                className="text-xs"
                                                style={{ color: "var(--pencil-tertiary)" }}
                                            >
                                                Waktu belajar
                                            </div>
                                            <div className="text-sm font-semibold">
                                                {progress.roadmap?.weeklyHours || "Belum diisi"}
                                            </div>
                                        </div>
                                        <div className="office-mini">
                                            <div
                                                className="text-xs"
                                                style={{ color: "var(--pencil-tertiary)" }}
                                            >
                                                Jawaban tersimpan
                                            </div>
                                            <div className="text-sm font-semibold tabular-nums">
                                                {Object.keys(progress.surveyAnswers || {}).length}{" "}
                                                isian
                                            </div>
                                        </div>
                                    </div>
                                    <div className="office-panel-actions">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => go("/survey")}
                                        >
                                            Ulangi survei
                                        </Button>
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => go("/roadmap")}
                                        >
                                            Lihat roadmap
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <div className="office-empty office-empty-small">
                                    <Mascot mood="thinking" size={64} />
                                    <div className="font-pixel text-xl">Belum ada hasil survei</div>
                                    <p
                                        className="text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Isi Survei AI dulu agar Sky bisa menyusun roadmap 5 level.
                                    </p>
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        onClick={() => go("/survey")}
                                    >
                                        Mulai survei
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}

                    {tab === "portfolio" && portfolioUnlocked && (
                        <div className="space-y-3">
                            {items.length === 0 ? (
                                <div className="office-empty office-empty-small">
                                    <Mascot mood="happy" size={60} />
                                    <div className="font-pixel text-xl">
                                        Belum ada proyek tersimpan
                                    </div>
                                    <p
                                        className="text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Buat proyek pertamamu di halaman Pilih Langkah.
                                    </p>
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        onClick={() => go("/next-steps")}
                                    >
                                        Buat portofolio
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {items.map((item) => (
                                        <div key={item.id} className="office-mini">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="text-sm font-semibold">
                                                    {item.title}
                                                </div>
                                                <Badge tone="blue">{item.trackName}</Badge>
                                            </div>
                                            <div
                                                className="text-xs"
                                                style={{ color: "var(--graphite-secondary)" }}
                                            >
                                                {item.description}
                                            </div>
                                        </div>
                                    ))}
                                    <div className="office-panel-actions">
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => go("/portfolio")}
                                        >
                                            Buka halaman portofolio
                                        </Button>
                                    </div>
                                </div>
                            )}
                            {exercises.length > 0 && (
                                <div
                                    className="text-xs"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    {exercises.length} catatan latihan tersimpan dari materi.
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

/* --------------------------------------------------------------------------
   Panel: Dokumen Roadmap (Stempel SETUJU / REVISI)
   -------------------------------------------------------------------------- */

export function RoadmapDocumentPanel({ progress, onClose, onNavigate }) {
    const { approveCurrentRoadmap, updateRoadmapRevision } = useApp();
    const reduce = useReducedMotion();
    const roadmap = progress.roadmap;
    const [stamp, setStamp] = useState(() =>
        roadmap?.approved ? { type: "setuju", id: "approved-initial" } : null,
    );
    const [revisionOpen, setRevisionOpen] = useState(false);
    const [revisionNote, setRevisionNote] = useState("");

    const handleApprove = () => {
        if (!roadmap) return;
        setStamp({ type: "setuju", id: Date.now() });
        approveCurrentRoadmap({ ...roadmap, approved: true });
        setRevisionOpen(false);
    };

    const applyRevision = (event) => {
        event.preventDefault();
        if (!revisionNote.trim() || !roadmap) return;
        setStamp({ type: "revisi", id: Date.now() });
        updateRoadmapRevision({
            ...roadmap,
            version: (roadmap.version || 1) + 1,
            revisionNote: revisionNote.trim(),
            approved: false,
        });
        setRevisionNote("");
        setRevisionOpen(false);
    };

    return (
        <div className="space-y-4">
            {!roadmap ? (
                <div className="office-empty">
                    <Mascot mood="thinking" size={64} />
                    <div className="font-pixel text-2xl">Belum ada dokumen roadmap</div>
                    <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                        Selesaikan Survei AI terlebih dahulu sebelum memberi stempel SETUJU atau
                        REVISI.
                    </p>
                    <Button
                        variant="primary"
                        onClick={() => {
                            onClose();
                            onNavigate("/survey");
                        }}
                    >
                        Ke survei AI
                    </Button>
                </div>
            ) : (
                <>
                    <div className="office-document">
                        <div className="office-document-tape" aria-hidden="true" />

                        <AnimatePresence>
                            {stamp && (
                                <motion.div
                                    key={stamp.id}
                                    initial={
                                        reduce ? false : { rotate: -22, scale: 1.8, opacity: 0 }
                                    }
                                    animate={{ rotate: -10, scale: 1, opacity: 1 }}
                                    exit={reduce ? undefined : { scale: 0.9, opacity: 0 }}
                                    transition={
                                        reduce
                                            ? { duration: 0 }
                                            : { type: "spring", stiffness: 420, damping: 20 }
                                    }
                                    className={`stamp-seal office-stamp-pos ${
                                        stamp.type === "setuju"
                                            ? "stamp-seal-setuju"
                                            : "stamp-seal-revisi"
                                    }`}
                                    aria-live="polite"
                                >
                                    {stamp.type === "setuju" ? "SETUJU" : "REVISI"}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="pr-24 sm:pr-32">
                            <div
                                className="text-xs font-semibold"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                dokumen_roadmap_v{roadmap.version || 1}.doc
                            </div>
                            <h3 className="font-pixel text-2xl m-0">{roadmap.trackName}</h3>
                            <p
                                className="text-sm m-0 mt-1"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {roadmap.summary}
                            </p>
                        </div>

                        <div className="office-document-meta">
                            <span>
                                Target: <strong>{roadmap.careerGoal}</strong>
                            </span>
                            <span>
                                Estimasi: <strong>{roadmap.totalWeeks} minggu</strong>
                            </span>
                            <span>
                                Waktu: <strong>{roadmap.weeklyHours}</strong>
                            </span>
                        </div>

                        <ol className="office-document-levels">
                            {(roadmap.levels || []).map((level) => (
                                <li key={level.id}>
                                    <span className="office-document-num">{level.level}</span>
                                    <span className="min-w-0 truncate">{level.title}</span>
                                    <span className="tabular-nums text-xs">{level.duration}</span>
                                </li>
                            ))}
                        </ol>

                        <div className="office-document-decision">
                            <div
                                className="text-xs font-semibold mb-2"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                Berikan cap keputusanmu
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button variant="mint" onClick={handleApprove}>
                                    Cap SETUJU
                                </Button>
                                <Button variant="danger" onClick={() => setRevisionOpen(true)}>
                                    Cap REVISI
                                </Button>
                            </div>
                        </div>

                        {revisionOpen && (
                            <form
                                onSubmit={applyRevision}
                                className="mt-3 space-y-2.5 rounded-[8px] p-3.5"
                                style={{ backgroundColor: "var(--manila-folder)" }}
                            >
                                <label
                                    htmlFor="office-revision-note"
                                    className="block text-xs font-semibold"
                                    style={{ color: "var(--stapler-ink)" }}
                                >
                                    Tulis catatan revisi:
                                </label>
                                <textarea
                                    id="office-revision-note"
                                    rows={3}
                                    value={revisionNote}
                                    onChange={(event) => setRevisionNote(event.target.value)}
                                    placeholder="Contoh: percepat jadwal atau perbanyak latihan praktik..."
                                    className="y2k-input w-full"
                                    required
                                />
                                <div className="flex flex-wrap gap-2">
                                    <Button type="submit" variant="primary" size="sm">
                                        Terapkan Revisi
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setRevisionOpen(false)}
                                    >
                                        Batal
                                    </Button>
                                </div>
                            </form>
                        )}
                    </div>

                    <div className="office-panel-actions">
                        <Button variant="ghost" onClick={onClose}>
                            Tutup
                        </Button>
                        <Button
                            variant="primary"
                            onClick={() => {
                                onClose();
                                onNavigate("/validation-1");
                            }}
                        >
                            Buka halaman validasi
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}

/* --------------------------------------------------------------------------
   Panel: Kotak Surat (Lowongan, vendor langsung tampil)
   -------------------------------------------------------------------------- */

export function MailPanel({ onClose, onNavigate }) {
    const reduceMotion = useReducedMotion();
    const [selected, setSelected] = useState(null);
    const jobs = MOCK_VENDORS_AND_JOBS.slice(0, 4);

    return (
        <div className="space-y-4">
            <div
                className="flex flex-col items-center gap-2 rounded-[10px] p-4 text-center"
                style={{ backgroundColor: "var(--manila-folder)" }}
            >
                <div className="office-mail-envelope" aria-hidden="true">
                    <EnvelopeIcon className="h-9 w-9" />
                </div>
                <div className="font-pixel text-2xl">Kotak Surat Lowongan</div>
                <p className="text-xs m-0" style={{ color: "var(--graphite-secondary)" }}>
                    {jobs.length} lowongan (data contoh). Vendor langsung ditampilkan pada setiap
                    baris.
                </p>
            </div>

            <div className="office-job-list">
                {jobs.map((job, index) => (
                    <button
                        key={job.id}
                        type="button"
                        onClick={() => setSelected(job)}
                        className="office-job-row"
                    >
                        <span className="office-job-logo" aria-hidden="true">
                            {job.vendor.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1 text-left">
                            <span className="block text-sm font-semibold truncate">
                                {job.title}
                            </span>
                            <span
                                className="block text-xs truncate"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                {job.vendor}, {job.location}
                            </span>
                        </span>
                        {index < 2 && <Badge tone="butter">Baru</Badge>}
                        <Badge tone="mint" className="tabular-nums">
                            {job.matchScore}%
                        </Badge>
                    </button>
                ))}
            </div>

            <AnimatePresence>
                {selected && (
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                        className="office-job-detail space-y-3"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <div
                                    className="text-xs font-semibold"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Data contoh
                                </div>
                                <div className="font-pixel text-xl">{selected.title}</div>
                                <div
                                    className="text-sm font-semibold"
                                    style={{ color: "var(--cobalt-ink)" }}
                                >
                                    {selected.vendor}
                                </div>
                            </div>
                            <Badge tone="mint" className="tabular-nums">
                                {selected.matchScore}% cocok
                            </Badge>
                        </div>
                        <div className="office-grid-2">
                            <div className="office-mini">
                                <div
                                    className="text-xs"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Lokasi
                                </div>
                                <div className="text-sm">{selected.location}</div>
                            </div>
                            <div className="office-mini">
                                <div
                                    className="text-xs"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Jenis
                                </div>
                                <div className="text-sm">{selected.type}</div>
                            </div>
                            <div className="office-mini">
                                <div
                                    className="text-xs"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Estimasi
                                </div>
                                <div className="text-sm tabular-nums">{selected.salary}</div>
                            </div>
                            <div className="office-mini">
                                <div
                                    className="text-xs"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Skill
                                </div>
                                <div className="text-sm">{selected.skills.join(", ")}</div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="office-panel-actions">
                <Button variant="ghost" onClick={onClose}>
                    Tutup
                </Button>
                <Button
                    variant="mint"
                    onClick={() => {
                        onClose();
                        onNavigate("/jobs");
                    }}
                >
                    Buka halaman lowongan
                </Button>
            </div>
        </div>
    );
}

/* --------------------------------------------------------------------------
   Panel: Chat Sky
   -------------------------------------------------------------------------- */

export function ChatPanel({ progress, onClose }) {
    const stage = Math.min(7, Math.max(1, progress.unlockedStage));
    const [messages, setMessages] = useState([
        {
            id: "welcome",
            from: "koko",
            text: `Halo! Aku Sky di mejamu. Saat ini kamu berada di Tahap ${stage} dari 7. Ada yang ingin kamu tanyakan?`,
        },
    ]);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const timeoutRef = useRef(null);

    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    const replyFor = (text) => {
        const value = text.toLowerCase();
        if (value.includes("roadmap")) {
            return progress.roadmap
                ? `Roadmapmu jalur ${progress.roadmap.trackName} terdiri dari 5 level. Lihat whiteboard di dinding untuk ringkasannya, atau dokumen roadmap di meja untuk memberi cap SETUJU/REVISI.`
                : "Roadmap belum ada. Mulai dari Survei AI (Tahap 1) supaya aku bisa menyusun 5 level untukmu.";
        }
        if (value.includes("uji") || value.includes("kuis")) {
            return "Uji kompetensi terbuka setelah seluruh 5 level materi selesai. Lulus dengan skor minimal 70% untuk membuka Pilih Langkah dan Lowongan.";
        }
        if (value.includes("lowongan")) {
            return "Amplop di meja berisi lowongan contoh lengkap dengan nama vendor. Kamu bisa melamar tanpa wajib punya portofolio.";
        }
        if (value.includes("portofolio")) {
            return "Portofolio baru terbuka setelah 5 level materi dan uji kompetensi (minimal 70%) tuntas.";
        }
        return "Dicatat! Kamu bisa klik benda-benda di ruang kantor untuk langsung membuka fitur terkait.";
    };

    const send = (text) => {
        const value = text.trim();
        if (!value) return;
        setMessages((prev) => [...prev, { id: `user-${Date.now()}`, from: "user", text: value }]);
        setTyping(true);
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setMessages((prev) => [
                ...prev,
                { id: `koko-${Date.now()}`, from: "koko", text: replyFor(value) },
            ]);
            setTyping(false);
        }, 600);
    };

    return (
        <div className="office-chat">
            <div className="office-chat-head">
                <Mascot mood={typing ? "thinking" : "happy"} size={48} />
                <div>
                    <div className="font-pixel text-xl">Sky</div>
                    <div className="text-xs" style={{ color: "var(--pencil-tertiary)" }}>
                        {typing ? "Sedang mengetik..." : "Siap membantu"}
                    </div>
                </div>
            </div>

            <div className="office-chat-log" aria-live="polite">
                {messages.map((message) => (
                    <div key={message.id} className={`chat-bubble chat-${message.from}`}>
                        {message.text}
                    </div>
                ))}
                {typing && <div className="chat-bubble chat-koko">Mengetik...</div>}
            </div>

            <div className="office-chat-quick">
                {QUICK_REPLIES.map((reply) => (
                    <button
                        key={reply}
                        type="button"
                        onClick={() => send(reply)}
                        className="office-tab"
                    >
                        {reply}
                    </button>
                ))}
            </div>

            <form
                className="office-chat-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    send(input);
                    setInput("");
                }}
            >
                <label htmlFor="office-chat-input" className="sr-only">
                    Pesan untuk Sky
                </label>
                <input
                    id="office-chat-input"
                    className="y2k-input"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Tulis pertanyaanmu..."
                />
                <Button type="submit" variant="primary">
                    Kirim
                </Button>
            </form>

            <div className="office-panel-actions">
                <Button variant="ghost" onClick={onClose}>
                    Tutup
                </Button>
            </div>
        </div>
    );
}

/* --------------------------------------------------------------------------
   Panel: Rak Piala & Tanaman (Progres)
   -------------------------------------------------------------------------- */

export function ProgressPanel({ progress, onClose, onNavigate }) {
    const levels = progress.roadmap?.levels || [];
    const totalItems = (levels.length || 5) * 4;
    const completed = progress.completedMaterialIds.length;
    const fullLevels = countFullLevels(levels, progress.completedMaterialIds);
    const percent = totalItems ? Math.round((completed / totalItems) * 100) : 0;
    const passed = Boolean(progress.validationResult?.passed);

    return (
        <div className="space-y-4">
            <div className="office-progress-head">
                <div>
                    <div
                        className="text-xs font-semibold"
                        style={{ color: "var(--pencil-tertiary)" }}
                    >
                        rak_piala_dan_tanaman.txt
                    </div>
                    <h3 className="font-pixel text-2xl m-0">Progres Meja Kerja</h3>
                </div>
                <Badge tone="mint" className="tabular-nums">
                    {fullLevels} / 5 level
                </Badge>
            </div>

            <div className="office-achievements">
                {[1, 2, 3, 4, 5].map((level) => {
                    const won = level <= fullLevels;
                    const isNext = level === fullLevels + 1;
                    return (
                        <div
                            key={level}
                            className={`office-trophy ${won ? "is-won" : ""} ${isNext ? "is-next" : ""}`}
                            title={`Level ${level}`}
                        >
                            <TrophyIcon className="h-6 w-6" />
                            <span>Lv {level}</span>
                        </div>
                    );
                })}
            </div>

            <div className="office-plant-wrap">
                <div className="flex items-center gap-4">
                    <GrowingPlantSvg fullLevels={fullLevels} width={110} height={106} />
                    <div className="space-y-1">
                        <div className="font-pixel text-xl">Tanaman Mejamu</div>
                        <p
                            className="text-xs sm:text-sm m-0"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            {fullLevels === 0
                                ? "Masih berupa tunas kecil. Selesaikan Level 1 untuk menumbuhkan daun baru."
                                : fullLevels < 5
                                  ? `Tumbuh subur! ${fullLevels} dari 5 level sudah tuntas.`
                                  : "Mekar sempurna! Semua 5 level telah kamu selesaikan."}
                        </p>
                    </div>
                </div>
            </div>

            <div className="office-stat-grid">
                <div className="office-mini">
                    <div className="text-xs" style={{ color: "var(--pencil-tertiary)" }}>
                        Item materi
                    </div>
                    <div className="font-pixel text-2xl tabular-nums">
                        {completed} / {totalItems}
                    </div>
                </div>
                <div className="office-mini">
                    <div className="text-xs" style={{ color: "var(--pencil-tertiary)" }}>
                        Uji kompetensi
                    </div>
                    <div className="font-pixel text-2xl">{passed ? "Lulus" : "Belum"}</div>
                </div>
            </div>

            <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                    <span>Progres keseluruhan materi</span>
                    <span className="tabular-nums font-semibold">{percent}%</span>
                </div>
                <div className="y2k-progress-track">
                    <div
                        className="y2k-progress-fill"
                        style={{ transform: `scaleX(${completed / totalItems || 0})` }}
                    />
                </div>
            </div>

            <div className="office-panel-actions">
                <Button variant="ghost" onClick={onClose}>
                    Tutup
                </Button>
                <Button
                    variant="primary"
                    onClick={() => {
                        onClose();
                        onNavigate?.("/materials");
                    }}
                >
                    Ke halaman materi
                </Button>
            </div>
        </div>
    );
}

/* --------------------------------------------------------------------------
   Panel: Sticky Notes (Tugas Hari Ini)
   -------------------------------------------------------------------------- */

export function TasksPanel({ tasks, onComplete, onMove, onRemove, onReset, onClose, onNavigate }) {
    const [tab, setTab] = useState("active");

    const counts = {
        active: tasks.filter((t) => t.status === "active").length,
        done: tasks.filter((t) => t.status === "done").length,
        trash: tasks.filter((t) => t.status === "trash").length,
    };

    const items = tasks.filter((t) => t.status === tab);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div
                        className="text-xs font-semibold"
                        style={{ color: "var(--pencil-tertiary)" }}
                    >
                        tugas_hari_ini.txt
                    </div>
                    <h3 className="font-pixel text-2xl m-0">Sticky Notes Tugas</h3>
                </div>
                <Badge tone="butter" className="tabular-nums">
                    {counts.active} aktif
                </Badge>
            </div>

            <div className="office-tabs" role="tablist" aria-label="Status tugas">
                <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "active"}
                    onClick={() => setTab("active")}
                    className="office-tab"
                >
                    Aktif ({counts.active})
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "done"}
                    onClick={() => setTab("done")}
                    className="office-tab"
                >
                    Selesai ({counts.done})
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "trash"}
                    onClick={() => setTab("trash")}
                    className="office-tab"
                >
                    Tempat Sampah ({counts.trash})
                </button>
            </div>

            <div className="space-y-2">
                {items.length === 0 ? (
                    <div className="office-empty office-empty-small">
                        <Mascot mood="happy" size={56} />
                        <div className="font-pixel text-xl">
                            {tab === "active" ? "Semua tugas selesai!" : "Kosong"}
                        </div>
                        <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                            {tab === "active"
                                ? "Semua sticky note sudah dicoret dan dibuang ke tempat sampah."
                                : "Belum ada catatan pada tab ini."}
                        </p>
                        {tab === "active" && (
                            <Button variant="ghost" size="sm" onClick={onReset}>
                                Muat ulang contoh tugas
                            </Button>
                        )}
                    </div>
                ) : (
                    items.map((item) => (
                        <div key={item.id} className={`office-task is-${item.status}`}>
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-semibold">{item.title}</span>
                                    <Badge
                                        tone={
                                            item.status === "done"
                                                ? "mint"
                                                : item.status === "trash"
                                                  ? "blush"
                                                  : "butter"
                                        }
                                    >
                                        {item.tag}
                                    </Badge>
                                </div>
                                <div
                                    className="text-xs"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    {item.detail}
                                </div>
                                <div
                                    className="text-[11px]"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Estimasi {item.time}
                                </div>
                            </div>
                            <div className="office-task-actions">
                                {tab === "active" && (
                                    <>
                                        <Button
                                            variant="mint"
                                            size="sm"
                                            onClick={() => onComplete(item.id)}
                                        >
                                            Selesai
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => onMove(item.id, "trash")}
                                        >
                                            Buang
                                        </Button>
                                    </>
                                )}
                                {tab === "done" && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => onMove(item.id, "active")}
                                    >
                                        Pulihkan
                                    </Button>
                                )}
                                {tab === "trash" && (
                                    <>
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => onMove(item.id, "active")}
                                        >
                                            Pulihkan
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => onRemove(item.id)}
                                        >
                                            Hapus
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="office-panel-actions">
                <Button variant="ghost" onClick={onClose}>
                    Tutup
                </Button>
                <Button
                    variant="primary"
                    onClick={() => {
                        onClose();
                        onNavigate("/materials");
                    }}
                >
                    Ke materi
                </Button>
            </div>
        </div>
    );
}
