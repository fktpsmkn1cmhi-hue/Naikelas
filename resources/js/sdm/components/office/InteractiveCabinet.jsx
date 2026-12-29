import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Button from "../Button";
import Badge from "../Badge";
import Mascot from "../Mascot";
import { LockIcon, CheckBadgeIcon } from "../OfficeIcons";
import { GrowingPlantSvg, TrophyIcon } from "./OfficePanels";

export const BINDERS = [
    {
        id: "survei",
        label: "Survei",
        color: "#DCE8FF",
        spine: "#2F6FE0",
        ink: "#33202E",
        route: "/survey",
    },
    {
        id: "roadmap",
        label: "Roadmap",
        color: "#D3F5E6",
        spine: "#35B97F",
        ink: "#33202E",
        route: "/roadmap",
    },
    {
        id: "materi",
        label: "Materi",
        color: "#FFF0B3",
        spine: "#FFD347",
        ink: "#33202E",
        route: "/materials",
    },
    {
        id: "porto",
        label: "Porto",
        color: "#E8DEFF",
        spine: "#8B6CD9",
        ink: "#33202E",
        route: "/portfolio",
        requiresUnlock: true,
    },
    {
        id: "loker",
        label: "Loker",
        color: "#FCDCE8",
        spine: "#EC6D97",
        ink: "#33202E",
        route: "/jobs",
    },
];

export function InteractiveCabinet({
    fullLevels,
    portfolioUnlocked,
    cabinetOpen,
    isPrimarySurvey,
    onToggleCabinet,
    onSelectBinder,
    onOpenProgress,
}) {
    const reduce = useReducedMotion();
    const [lockedNote, setLockedNote] = useState(false);

    const handleBinderClick = (binder) => {
        if (binder.requiresUnlock && !portfolioUnlocked) {
            setLockedNote(true);
            setTimeout(() => setLockedNote(false), 2200);
            return;
        }
        onSelectBinder(binder);
    };

    return (
        <div
            className="px-cabinet"
            style={{ left: 16, top: 24, width: 196, height: 404 }}
            aria-label="Lemari arsip krem"
        >
            {/* Rak Atas: 5 Binder Pastel */}
            <div className="px-shelf px-shelf-binders">
                {BINDERS.map((binder) => {
                    const isLocked = binder.requiresUnlock && !portfolioUnlocked;
                    const isPrimary = isPrimarySurvey && binder.id === "survei";
                    return (
                        <button
                            key={binder.id}
                            type="button"
                            onClick={() => handleBinderClick(binder)}
                            aria-label={
                                isLocked
                                    ? `Binder ${binder.label} terkunci, selesaikan 5 level dan uji kompetensi`
                                    : `Buka Binder ${binder.label}`
                            }
                            className={`px-binder ${isLocked ? "is-locked" : ""} ${isPrimary ? "is-primary-focus" : ""}`}
                            style={{
                                "--binder-bg": binder.color,
                                "--binder-spine": binder.spine,
                            }}
                        >
                            <span className="px-tooltip is-below">
                                {isLocked ? `${binder.label} (Terkunci)` : `Binder ${binder.label}`}
                            </span>
                            {isPrimary && <span className="px-focus-flag">Mulai</span>}
                            <span className="px-binder-hole" aria-hidden="true" />
                            <span className="px-binder-label">{binder.label}</span>
                            {isLocked && (
                                <span className="px-binder-lock" aria-hidden="true">
                                    <LockIcon className="w-2.5 h-2.5" />
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {lockedNote && (
                <div className="px-cabinet-toast" role="status" aria-live="polite">
                    Porto terbuka setelah 5 level &amp; uji lulus
                </div>
            )}

            {/* Rak Tengah: Tanaman Progres (tumbuh tiap level selesai) */}
            <div className="px-shelf px-shelf-middle">
                <button
                    type="button"
                    onClick={onOpenProgress}
                    aria-label={`Tanaman progres: ${fullLevels} dari 5 level selesai`}
                    className="px-hotspot px-plant-btn"
                >
                    <span className="px-tooltip">Tanaman Progres ({fullLevels}/5)</span>
                    <GrowingPlantSvg fullLevels={fullLevels} width={64} height={62} />
                    <span className="px-plant-caption">{fullLevels}/5 Lv</span>
                </button>
            </div>

            {/* Rak Bawah: Pintu Lemari (Sertifikat & Piala) */}
            <div className="px-cabinet-doors-wrap">
                <div className="px-cabinet-inside" aria-hidden={!cabinetOpen}>
                    <button
                        type="button"
                        onClick={onOpenProgress}
                        className="px-cabinet-inside-btn"
                        aria-label={`Buka detail ${fullLevels} piala dan sertifikat`}
                    >
                        <span className="px-cert-tag">
                            <CheckBadgeIcon className="w-3 h-3" />
                            <span>{fullLevels >= 5 ? "Sertifikat" : `${fullLevels}/5 Piala`}</span>
                        </span>
                        <span className="px-trophies-row">
                            {[1, 2, 3, 4, 5].map((n) => (
                                <TrophyIcon
                                    key={n}
                                    className={`w-3.5 h-3.5 ${n <= fullLevels ? "text-[#FFD347]" : "opacity-30"}`}
                                />
                            ))}
                        </span>
                    </button>
                </div>

                <button
                    type="button"
                    onClick={onToggleCabinet}
                    aria-expanded={cabinetOpen}
                    aria-label={
                        cabinetOpen
                            ? "Tutup pintu lemari piala"
                            : "Buka pintu lemari piala dan sertifikat"
                    }
                    className={`px-doors-btn ${cabinetOpen ? "is-open" : ""}`}
                >
                    <span className="px-tooltip">
                        {cabinetOpen ? "Tutup Lemari Piala" : "Buka Lemari Piala"}
                    </span>
                    <span className="px-door is-left">
                        <span className="px-door-knob" />
                    </span>
                    <span className="px-door is-right">
                        <span className="px-door-knob" />
                    </span>
                </button>
            </div>
        </div>
    );
}

/* --------------------------------------------------------------------------
   Modal Binder (buka 240ms ease-out, tutup 150ms, bisa dibatalkan / Esc)
   -------------------------------------------------------------------------- */

export function BinderModal({ binder, progress, user, onClose, onNavigate }) {
    const reduce = useReducedMotion();
    const [pageIdx, setPageIdx] = useState(0);

    if (!binder) return null;

    const levels = progress.roadmap?.levels || [];
    const pagesByBinder = {
        survei: [
            {
                title: "Ringkasan Profil & Survei",
                body: progress.surveyAnswers
                    ? `Bidang: ${progress.roadmap?.trackName || "-"}. Target: ${progress.roadmap?.careerGoal || "-"}. Waktu belajar: ${progress.roadmap?.weeklyHours || "-"}.`
                    : "Kamu belum mengisi Survei AI. Mulai survei 6 pertanyaan singkat bersama Sky untuk menyusun roadmap 5 level.",
            },
            {
                title: "Data Peserta",
                body: `Nama: ${user?.name || "Peserta Naikelas"}. Email: ${user?.email || "-"}. Jawaban tersimpan: ${Object.keys(progress.surveyAnswers || {}).length}.`,
            },
        ],
        roadmap: [
            {
                title: progress.roadmap?.trackName || "Roadmap 5 Level",
                body:
                    progress.roadmap?.summary ||
                    "Selesaikan Survei AI agar roadmap 5 level disusun otomatis sesuai targetmu.",
            },
            {
                title: "Susunan 5 Level",
                body: levels.length
                    ? levels.map((l) => `Level ${l.level}: ${l.title} (${l.duration})`).join(" • ")
                    : "Belum ada level tersusun.",
            },
        ],
        materi: [
            {
                title: "Progres Materi",
                body: `Selesai ${progress.completedMaterialIds.length} dari ${(levels.length || 5) * 4} item materi.`,
            },
            {
                title: "Ritme Belajar",
                body: "Fokus menyelesaikan 1 topik per sesi belajar, lalu catat hasil latihan untuk bahan portofolio.",
            },
        ],
        porto: [
            {
                title: "Portofolio Siap Kerja",
                body: (progress.portfolioItems || []).length
                    ? `${progress.portfolioItems.length} proyek portofolio tersimpan.`
                    : "Portofolio sudah terbuka. Tambah proyek pertamamu di halaman Pilih Langkah.",
            },
        ],
        loker: [
            {
                title: "Penyaluran Lowongan Vendor",
                body: progress.validationResult?.passed
                    ? `Akses lowongan terbuka (Skor Uji: ${progress.validationResult.score}%).`
                    : "Terbuka otomatis setelah 5 level materi dan Uji Kompetensi (skor minimal 70%) tuntas.",
            },
        ],
    };

    const pages = pagesByBinder[binder.id] || pagesByBinder.survei;
    const currentPage = pages[pageIdx] || pages[0];

    return (
        <div
            className="px-modal-backdrop"
            data-lenis-prevent
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`Binder ${binder.label}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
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
                              y: 5,
                              scale: 0.99,
                              transition: {
                                  duration: reduce ? 0.08 : 0.14,
                                  ease: [0.23, 1, 0.32, 1],
                              },
                          }
                }
                className="px-binder-book"
                style={{ "--binder-bg": binder.color, "--binder-spine": binder.spine }}
            >
                <div className="px-binder-book-side">
                    <div className="flex items-center justify-between gap-2">
                        <Badge tone="neutral">Binder {binder.label}</Badge>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup binder"
                            className="px-close-btn"
                        >
                            ×
                        </button>
                    </div>
                    <div className="mt-4 space-y-2">
                        <Mascot mood="happy" size={58} />
                        <h2 className="px-heading text-2xl m-0">Arsip {binder.label}</h2>
                        <p className="text-xs m-0 opacity-85">
                            Halaman {pageIdx + 1} / {pages.length}
                        </p>
                    </div>
                </div>

                <div className="px-binder-book-page">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={pageIdx}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            className="space-y-2.5 min-h-[130px]"
                        >
                            <h3 className="px-heading text-xl m-0">{currentPage.title}</h3>
                            <p
                                className="text-sm leading-relaxed m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {currentPage.body}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-4 border-t border-[#33202E]/20">
                        <div className="flex gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={pageIdx === 0}
                                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                            >
                                ← Kiri
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={pageIdx >= pages.length - 1}
                                onClick={() => setPageIdx((p) => Math.min(pages.length - 1, p + 1))}
                            >
                                Kanan →
                            </Button>
                        </div>
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                                onClose();
                                onNavigate(binder.route);
                            }}
                        >
                            Buka {binder.label}
                        </Button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
