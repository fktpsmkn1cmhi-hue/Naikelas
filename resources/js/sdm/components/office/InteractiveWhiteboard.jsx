import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Button from "../Button";
import Badge from "../Badge";
import { CheckBadgeIcon, LockIcon } from "../OfficeIcons";

const DEFAULT_LEVELS = [
    {
        id: "lvl-1",
        level: 1,
        title: "Fondasi Kerja Digital",
        skills: ["Dasar HTML & Dokumen", "Alur Kerja Harian"],
    },
    {
        id: "lvl-2",
        level: 2,
        title: "Praktik Inti Bidang",
        skills: ["Struktur & Layout", "Latihan Terpandu"],
    },
    {
        id: "lvl-3",
        level: 3,
        title: "Studi Kasus Kantor",
        skills: ["Analisis Tugas", "Kolaborasi Tim"],
    },
    { id: "lvl-4", level: 4, title: "Proyek Mini", skills: ["Eksekusi Karya", "Review Mandiri"] },
    {
        id: "lvl-5",
        level: 5,
        title: "Siap Kerja & CV",
        skills: ["Simulasi Interview", "Evaluasi Akhir"],
    },
];

function getTopicsForLevel(lvl) {
    if (Array.isArray(lvl.skills) && lvl.skills.length > 0) {
        return lvl.skills;
    }
    return ["Artikel Inti", "Latihan Praktik"];
}

/**
 * Whiteboard di dinding (kanvas 800x450):
 * - Menampilkan posisi user di 5 level.
 * - HANYA level aktif yang menampilkan daftar topiknya; level lain cukup nama & status.
 * - Tidak ada pemotongan teks dengan "...".
 */
export function InteractiveWhiteboardWall({
    progress,
    checkedTopics,
    validatedLevels,
    isPrimary,
    onOpenFullscreen,
}) {
    const levels = progress.roadmap?.levels?.length
        ? progress.roadmap.levels.slice(0, 5)
        : DEFAULT_LEVELS;
    const title =
        progress.roadmap?.careerGoal || progress.roadmap?.trackName || "Peta Belajar 5 Level";

    const activeLevelIdx = Math.min(4, validatedLevels.length);

    return (
        <button
            type="button"
            onClick={onOpenFullscreen}
            style={{ left: 228, top: 20, width: 396, height: 204 }}
            aria-label="Whiteboard Roadmap 5 Level — klik untuk membuka detail dan mencentang topik"
            className={`px-hotspot px-wb-wall ${isPrimary ? "is-primary-focus" : ""}`}
        >
            <span className="px-tooltip is-below">Whiteboard Roadmap (Klik untuk buka)</span>
            {isPrimary && <span className="px-focus-flag">Fokus Sekarang</span>}

            <div className="px-wb-frame">
                <div className="px-wb-surface">
                    <div className="px-wb-head">
                        <span className="px-wb-title">{title}</span>
                        <span className="px-wb-pill">{validatedLevels.length}/5 selesai</span>
                    </div>

                    <div className="px-wb-cols">
                        {levels.map((lvl, idx) => {
                            const lvlNum = lvl.level || idx + 1;
                            const isDone = validatedLevels.includes(lvlNum);
                            const isActive = idx === activeLevelIdx && !isDone;
                            const isLocked = idx > activeLevelIdx;
                            const topics = getTopicsForLevel(lvl);

                            return (
                                <div
                                    key={lvl.id || lvlNum}
                                    className={`px-wb-col ${isActive ? "is-active" : isDone ? "is-done" : "is-locked"}`}
                                >
                                    <div className="px-wb-col-top">
                                        <span className="px-wb-num">L{lvlNum}</span>
                                        {isDone ? (
                                            <span className="px-wb-mark">✓</span>
                                        ) : isLocked ? (
                                            <LockIcon className="w-2.5 h-2.5 opacity-60 shrink-0" />
                                        ) : (
                                            <span className="px-wb-active-dot" />
                                        )}
                                    </div>

                                    <div className="px-wb-name">{lvl.title}</div>

                                    {/* Hanya level aktif yang menampilkan topik agar kepadatan tetap tenang (4/10) */}
                                    {isActive && (
                                        <ul className="px-wb-topics">
                                            {topics.slice(0, 3).map((t, tIdx) => {
                                                const checked = Boolean(
                                                    checkedTopics[`${lvlNum}-${tIdx}`],
                                                );
                                                return (
                                                    <li key={t} className="px-wb-topic-item">
                                                        <span
                                                            className={`px-wb-chk ${checked ? "is-on" : ""}`}
                                                            aria-hidden="true"
                                                        >
                                                            {checked ? "✓" : ""}
                                                        </span>
                                                        <span
                                                            className={
                                                                checked
                                                                    ? "line-through opacity-60"
                                                                    : ""
                                                            }
                                                        >
                                                            {t}
                                                        </span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="px-wb-tray" aria-hidden="true">
                    <span className="px-marker m-blue" />
                    <span className="px-marker m-green" />
                    <span className="px-marker m-pink" />
                </div>
            </div>
        </button>
    );
}

/* --------------------------------------------------------------------------
   Whiteboard Fullscreen Modal (centang topik + validasi level)
   -------------------------------------------------------------------------- */

export function WhiteboardFullscreenModal({
    open,
    progress,
    checkedTopics,
    validatedLevels,
    onToggleTopic,
    onValidateLevel,
    onClose,
    onNavigate,
}) {
    const reduce = useReducedMotion();
    const [justUnlocked, setJustUnlocked] = useState(null);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    const levels = progress.roadmap?.levels?.length
        ? progress.roadmap.levels.slice(0, 5)
        : DEFAULT_LEVELS;
    const totalTopics = levels.reduce((acc, lvl) => acc + getTopicsForLevel(lvl).length, 0);
    const doneTopics = levels.reduce((acc, lvl, idx) => {
        const lvlNum = lvl.level || idx + 1;
        const topics = getTopicsForLevel(lvl);
        return acc + topics.filter((_, tIdx) => checkedTopics[`${lvlNum}-${tIdx}`]).length;
    }, 0);
    const overallPercent = totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0;

    const isLevelUnlocked = (idx) => {
        if (idx === 0) return true;
        const prevNum = levels[idx - 1]?.level || idx;
        return validatedLevels.includes(prevNum);
    };

    const handleValidate = (lvlNum) => {
        onValidateLevel(lvlNum);
        if (lvlNum < 5) {
            setJustUnlocked(lvlNum + 1);
            setTimeout(() => setJustUnlocked(null), 900);
        }
    };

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
                aria-label="Whiteboard Roadmap Penuh Layar"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    transition: { duration: reduce ? 0.1 : 0.24, ease: [0.23, 1, 0.32, 1] },
                }}
                exit={
                    reduce
                        ? { opacity: 0 }
                        : {
                              opacity: 0,
                              scale: 0.98,
                              transition: {
                                  duration: reduce ? 0.08 : 0.14,
                                  ease: [0.23, 1, 0.32, 1],
                              },
                          }
                }
                className="px-wb-modal"
            >
                <div className="px-wb-modal-head">
                    <div className="min-w-0">
                        <h2 className="px-heading text-2xl m-0">
                            Whiteboard:{" "}
                            {progress.roadmap?.careerGoal ||
                                progress.roadmap?.trackName ||
                                "Roadmap 5 Level"}
                        </h2>
                        <p
                            className="text-xs sm:text-sm m-0"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            Centang topik yang sudah dipelajari, lalu tekan{" "}
                            <strong>Validasi Level</strong> untuk membuka level berikutnya.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <Badge tone="mint" className="tabular-nums">
                            {overallPercent}% ({validatedLevels.length}/5 valid)
                        </Badge>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                onClose();
                                onNavigate("/roadmap");
                            }}
                        >
                            Halaman Roadmap
                        </Button>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup whiteboard"
                            className="px-close-btn"
                        >
                            ×
                        </button>
                    </div>
                </div>

                <div className="px-5 pt-3">
                    <div className="y2k-progress-track">
                        <div
                            className="y2k-progress-fill"
                            style={{ transform: `scaleX(${overallPercent / 100})` }}
                        />
                    </div>
                </div>

                <div className="px-wb-modal-body">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        {levels.map((lvl, idx) => {
                            const lvlNum = lvl.level || idx + 1;
                            const unlocked = isLevelUnlocked(idx);
                            const validated = validatedLevels.includes(lvlNum);
                            const topics = getTopicsForLevel(lvl);
                            const allChecked = topics.every(
                                (_, tIdx) => checkedTopics[`${lvlNum}-${tIdx}`],
                            );
                            const unlockingNow = justUnlocked === lvlNum;

                            return (
                                <div
                                    key={lvl.id || lvlNum}
                                    className={`px-wb-full-card ${validated ? "is-done" : unlocked ? "is-open" : "is-locked"}`}
                                >
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <Badge
                                            tone={
                                                validated ? "mint" : unlocked ? "blue" : "neutral"
                                            }
                                        >
                                            Level {lvlNum}
                                        </Badge>
                                        <AnimatePresence mode="wait">
                                            {!unlocked ? (
                                                <motion.span
                                                    key="locked"
                                                    exit={{ opacity: 0 }}
                                                    transition={{ duration: 0.18 }}
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C4956]"
                                                >
                                                    <LockIcon className="w-3.5 h-3.5" /> Kunci
                                                </motion.span>
                                            ) : unlockingNow ? (
                                                <motion.span
                                                    key="unlocking"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="text-xs font-bold text-[#155E3F]"
                                                >
                                                    Terbuka
                                                </motion.span>
                                            ) : validated ? (
                                                <span
                                                    key="valid"
                                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#155E3F]"
                                                >
                                                    <CheckBadgeIcon className="w-4 h-4" /> Selesai
                                                </span>
                                            ) : null}
                                        </AnimatePresence>
                                    </div>

                                    <h3 className="px-heading text-base leading-snug m-0 mb-2">
                                        {lvl.title}
                                    </h3>

                                    <ul className="space-y-2 list-none p-0 m-0 flex-1">
                                        {topics.map((topic, tIdx) => {
                                            const key = `${lvlNum}-${tIdx}`;
                                            const checked = Boolean(checkedTopics[key]);
                                            return (
                                                <li key={key}>
                                                    <label
                                                        className={`flex items-start gap-2 text-xs cursor-pointer select-none ${
                                                            !unlocked
                                                                ? "opacity-60 cursor-not-allowed"
                                                                : ""
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            disabled={!unlocked || validated}
                                                            checked={checked}
                                                            onChange={() => onToggleTopic(key)}
                                                            className="mt-0.5 h-4 w-4 accent-[#2F6FE0] shrink-0"
                                                        />
                                                        <span
                                                            className={
                                                                checked
                                                                    ? "line-through opacity-70"
                                                                    : ""
                                                            }
                                                        >
                                                            {topic}
                                                        </span>
                                                    </label>
                                                </li>
                                            );
                                        })}
                                    </ul>

                                    <div className="mt-3 pt-2.5 border-t border-[#33202E]/15">
                                        {validated ? (
                                            <div className="text-xs font-semibold text-[#155E3F]">
                                                ✓ Tervalidasi
                                            </div>
                                        ) : unlocked ? (
                                            <Button
                                                variant={allChecked ? "mint" : "ghost"}
                                                size="sm"
                                                fullWidth
                                                disabled={!allChecked}
                                                onClick={() => handleValidate(lvlNum)}
                                            >
                                                {allChecked
                                                    ? "Validasi Level"
                                                    : "Centang semua dulu"}
                                            </Button>
                                        ) : (
                                            <div className="text-[11px] text-[#5C4956]">
                                                Validasi Level {lvlNum - 1} dulu
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
