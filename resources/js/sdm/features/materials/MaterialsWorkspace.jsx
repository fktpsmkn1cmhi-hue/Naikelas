import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "../../context/AppContext";
import { materialService } from "../../services/materialService";
import { AI_COLLAB_OPTIONAL_MODULE } from "../../mocks/mockData";
import PixelCard from "../../components/PixelCard";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Mascot from "../../components/Mascot";
import SplitHeading from "../../components/SplitHeading";
import PixelDeskProgress from "../../components/PixelDeskProgress";
import KokoProactiveBanner from "../../components/KokoProactiveBanner";
import LevelVideoLessonPanel from "./LevelVideoLessonPanel";
import {
    LoadingState,
    EmptyState,
    ErrorState,
    PixelCelebration,
} from "../../components/StateFeedback";
import {
    StickyNoteIcon,
    DocumentIcon,
    ComputerIcon,
    CheckBadgeIcon,
} from "../../components/OfficeIcons";

const TYPE_META = {
    article: { label: "Artikel", tone: "blue" },
    video: { label: "Video", tone: "blush" },
    exercise: { label: "Latihan", tone: "lavender" },
    quiz: { label: "Kuis Singkat", tone: "butter" },
};

const VARIABLE_REWARDS = [
    {
        badge: "Stempel Rapi",
        mood: "happy",
        text: "Mantap! Satu materi tuntas — Sky langsung catat progres ini di map kariermu.",
    },
    {
        badge: "Ritme Stabil",
        mood: "cheering",
        text: "Langkah kecil yang konsisten seperti ini justru paling cepat bikin skill menempel.",
    },
    {
        badge: "Bekal Portofolio",
        mood: "happy",
        text: "Keren! Materi ini bakal jadi modal kuat waktu kamu menyusun portofolio nanti.",
    },
    {
        badge: "Naik Level",
        mood: "cheering",
        text: "Satu kotak tercentang lagi! Kamu selangkah lebih dekat ke Uji Kompetensi.",
    },
    {
        badge: "Catatan Sky",
        mood: "happy",
        text: "Bagus sekali — jangan lupa tarik napas sebentar atau minum air sebelum lanjut.",
    },
    {
        badge: "Siap Kerja",
        mood: "cheering",
        text: "Progresmu bikin persentase kecocokan lowongan ikut naik. Lanjut pelan-pelan ya!",
    },
];

export default function MaterialsWorkspace() {
    const {
        progress,
        setMaterialCompleted,
        completeAllInLevel,
        saveExerciseArtifact,
        toggleOptionalAiModule,
        applyLighterSchedule,
        recordCollaboration,
    } = useApp();
    const navigate = useNavigate();

    const [groups, setGroups] = useState([]);
    const [activeLevelIdx, setActiveLevelIdx] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [togglingId, setTogglingId] = useState(null);
    const [quizAnswers, setQuizAnswers] = useState({});
    const [celebrating, setCelebrating] = useState(false);
    const [rewardBanner, setRewardBanner] = useState(null);
    const [lastRewardIdx, setLastRewardIdx] = useState(-1);

    const pickVariableReward = (customTitle) => {
        let nextIdx = Math.floor(Math.random() * VARIABLE_REWARDS.length);
        if (nextIdx === lastRewardIdx) {
            nextIdx = (nextIdx + 1) % VARIABLE_REWARDS.length;
        }
        setLastRewardIdx(nextIdx);
        const chosen = VARIABLE_REWARDS[nextIdx];
        setRewardBanner({
            ...chosen,
            itemTitle: customTitle,
        });
    };

    // State simulasi Sky Proaktif (lama tidak aktif / kuis gagal)
    const [proactiveOffer, setProactiveOffer] = useState(null);
    const [proactiveFeedback, setProactiveFeedback] = useState("");

    // Form bahan portofolio per level
    const [artifactNote, setArtifactNote] = useState("");
    const [artifactLink, setArtifactLink] = useState("");
    const [artifactSavedMsg, setArtifactSavedMsg] = useState("");
    const videoLessonRef = useRef(null);

    const loadMaterials = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await materialService.getMaterials(progress.roadmap);
            setGroups(data);
        } catch (err) {
            setError(err.message || "Gagal memuat daftar materi.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMaterials();
    }, [progress.roadmap]);

    useEffect(() => {
        const timer = setTimeout(() => ScrollTrigger.refresh(), 100);
        return () => clearTimeout(timer);
    }, [activeLevelIdx, loading, proactiveOffer]);

    // Sinkronkan form catatan latihan saat berpindah tab level
    useEffect(() => {
        const grp = groups[activeLevelIdx];
        if (!grp) return;
        const existing = progress.exerciseNotes?.[grp.levelId];
        setArtifactNote(existing?.note || "");
        setArtifactLink(existing?.link || "");
        setArtifactSavedMsg("");
    }, [activeLevelIdx, groups, progress.exerciseNotes]);

    if (loading) return <LoadingState message="Menyiapkan buku catatan dan materi 5 level..." />;
    if (error) return <ErrorState message={error} onRetry={loadMaterials} />;
    if (!progress.roadmap || groups.length === 0) {
        return (
            <EmptyState
                title="Materi belum tersedia"
                description="Setujui roadmap 5 level di Tahap 3 terlebih dahulu agar daftar materi dan arahan AI terbuka."
                actionLabel="Ke Tahap 3: Persetujuan Roadmap"
                onAction={() => navigate("/validation-1")}
            />
        );
    }

    const totalItems = groups.reduce((acc, g) => acc + g.items.length, 0);
    const completedCount = progress.completedMaterialIds.length;
    const completedLevels = groups.filter((g) =>
        g.items.every((it) => progress.completedMaterialIds.includes(it.id)),
    ).length;
    const progressRatio = totalItems ? Math.min(1, completedCount / totalItems) : 0;
    const percent = Math.round(progressRatio * 100);

    const activeGroup = groups[activeLevelIdx] || groups[0];
    const allFiveLevelsDone = completedLevels >= groups.length && totalItems > 0;
    const weeklyTarget = progress.roadmap?.weeklyTargetSessions || 3;
    const weeklySessions = Math.min(weeklyTarget, progress.weeklySessions || 0);
    const matchPercent = progress.roadmap?.targetJobMatch?.matchPercent || 38;

    // Tugas Hari Ini: 1 artikel + 1 latihan (±15 menit) dari level aktif
    const todayArticle = activeGroup.items.find((i) => i.type === "article");
    const todayExercise = activeGroup.items.find((i) => i.type === "exercise");

    const handleToggleDone = async (itemId) => {
        const currentlyDone = progress.completedMaterialIds.includes(itemId);
        const targetItem = activeGroup.items.find((it) => it.id === itemId);
        setTogglingId(itemId);
        try {
            const res = await materialService.toggleCompleteItem(itemId, currentlyDone);
            setMaterialCompleted(res.itemId, res.completed, totalItems);
            if (res.completed) {
                pickVariableReward(targetItem?.title || "Materi selesai");
            }
            if (res.completed && completedCount + 1 >= totalItems) {
                setCelebrating(true);
                setTimeout(() => setCelebrating(false), 1800);
            }
        } finally {
            setTogglingId(null);
        }
    };

    const handleCompleteLevelQuick = () => {
        const ids = activeGroup.items.map((it) => it.id);
        completeAllInLevel(activeGroup.levelId, ids, totalItems);
        pickVariableReward(`Level ${activeGroup.levelNumber}: ${activeGroup.levelTitle}`);
        if (completedLevels + 1 >= groups.length) {
            setCelebrating(true);
            setTimeout(() => setCelebrating(false), 1800);
        }
    };

    const handleQuizPick = (item, idx) => {
        setQuizAnswers((prev) => ({ ...prev, [item.id]: idx }));
        if (idx !== item.correctIndex) {
            // Sky Proaktif saat kuis gagal: tawarkan penjelasan cara lain & latihan tambahan
            setProactiveOffer({
                kind: "quiz_failed",
                title: `Kuis Level ${activeGroup.levelNumber} belum tepat — mau coba penjelasan cara lain?`,
                observation: `Sky melihat jawabanmu di "${item.title}" belum pas. Itu wajar saat baru mengenal konsep baru.`,
                suggestion:
                    "Gunakan penjelasan analogi sederhana + 1 latihan tambahan 5 menit sebelum menjawab ulang.",
                extraDetail: `${item.altExplanation}\n\n${item.extraPractice}`,
                topic: `Kuis Singkat Level ${activeGroup.levelNumber}`,
            });
        }
    };

    const triggerInactivitySimulation = () => {
        setProactiveOffer({
            kind: "inactivity",
            title: "Kamu belum sempat belajar beberapa hari — mau jadwal lebih ringan?",
            observation:
                "Simulasi Sky Proaktif: Sky mengamati kamu sedang padat minggu ini dan belum membuka materi beberapa hari.",
            suggestion:
                "Ubah target mingguan menjadi 2 kali belajar santai (±15 menit per sesi) supaya tetap nyaman tanpa tekanan.",
            extraDetail:
                "Jadwal ringan membantu kamu tetap melangkah tanpa rasa tertinggal. Tidak ada penalti atau streak yang hangus.",
            topic: "Penyesuaian Jadwal Belajar",
        });
    };

    const handleSaveArtifact = (e) => {
        e.preventDefault();
        if (!artifactNote.trim()) return;
        saveExerciseArtifact(activeGroup.levelId, {
            levelNumber: activeGroup.levelNumber,
            title: `Latihan Level ${activeGroup.levelNumber}: ${activeGroup.levelTitle}`,
            note: artifactNote.trim(),
            link: artifactLink.trim(),
        });
        setArtifactSavedMsg("Hasil latihan tersimpan sebagai bahan portofolio.");
    };

    return (
        <div className="space-y-6">
            <PixelCelebration active={celebrating} />

            {/* Meja Kerja Pixel + Ekspresi Sky + Kenaikan Kecocokan Lowongan */}
            <PixelDeskProgress completedLevels={completedLevels} matchPercent={matchPercent} />

            {/* Hadiah Variabel: Apresiasi kecil yang bervariasi dari Sky setelah menyelesaikan materi */}
            {rewardBanner && (
                <div
                    role="status"
                    aria-live="polite"
                    className="y2k-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    style={{
                        backgroundColor: "var(--butter-tint, #FFF8DC)",
                        borderColor: "var(--lemon-pop, #FFD347)",
                    }}
                >
                    <div className="flex items-center gap-3">
                        <Mascot mood={rewardBanner.mood} size={56} />
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <Badge tone="mint">{rewardBanner.badge}</Badge>
                                <span
                                    className="text-xs font-semibold"
                                    style={{ color: "var(--stapler-ink)" }}
                                >
                                    {rewardBanner.itemTitle}
                                </span>
                            </div>
                            <p
                                className="text-xs sm:text-sm m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {rewardBanner.text}
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setRewardBanner(null)}>
                        Oke, lanjut
                    </Button>
                </div>
            )}

            {/* Simulasi Sky Proaktif */}
            {proactiveOffer && (
                <KokoProactiveBanner
                    title={proactiveOffer.title}
                    observation={proactiveOffer.observation}
                    suggestion={proactiveOffer.suggestion}
                    extraDetail={proactiveOffer.extraDetail}
                    onAccept={(reason) => {
                        if (proactiveOffer.kind === "inactivity") {
                            applyLighterSchedule(
                                2,
                                "Jadwal diperingan menjadi 2 kali/minggu sesuai saran Sky",
                            );
                            setProactiveFeedback(
                                "Jadwal diperbarui menjadi 2 kali belajar/minggu (lebih ringan).",
                            );
                        } else {
                            setProactiveFeedback(
                                "Penjelasan cara lain dan latihan tambahan aktif. Silakan coba jawab kuis lagi.",
                            );
                        }
                        recordCollaboration({
                            topic: proactiveOffer.topic,
                            kokoSuggestion: proactiveOffer.suggestion,
                            decision: "Terima",
                            reason,
                        });
                        setProactiveOffer(null);
                    }}
                    onModify={(customNote) => {
                        if (proactiveOffer.kind === "inactivity") {
                            applyLighterSchedule(3, `Disesuaikan pengguna: ${customNote}`);
                        }
                        recordCollaboration({
                            topic: proactiveOffer.topic,
                            kokoSuggestion: proactiveOffer.suggestion,
                            decision: "Ubah",
                            reason: customNote,
                        });
                        setProactiveFeedback(
                            `Penyesuaianmu dicatat dan diterapkan: "${customNote}".`,
                        );
                        setProactiveOffer(null);
                    }}
                    onReject={(reason) => {
                        recordCollaboration({
                            topic: proactiveOffer.topic,
                            kokoSuggestion: proactiveOffer.suggestion,
                            decision: "Tolak",
                            reason,
                        });
                        setProactiveFeedback("Saran Sky ditolak. Rencana belajarmu tidak diubah.");
                        setProactiveOffer(null);
                    }}
                />
            )}

            {proactiveFeedback && (
                <div
                    className="p-3 rounded-[8px] text-xs sm:text-sm font-medium flex items-center justify-between gap-2"
                    style={{
                        backgroundColor: "var(--cobalt-tint)",
                        color: "var(--cobalt-ink)",
                        boxShadow: "0 0 0 1px var(--hairline-default)",
                    }}
                >
                    <span>{proactiveFeedback}</span>
                    <button
                        type="button"
                        onClick={() => setProactiveFeedback("")}
                        className="text-xs underline bg-transparent border-0 cursor-pointer"
                        style={{ color: "var(--cobalt-ink)" }}
                    >
                        Tutup
                    </button>
                </div>
            )}

            {/* Tugas Hari Ini (±15 menit) + Target Mingguan (Tanpa Streak Harian) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <PixelCard variant="blue" animate={false} className="md:col-span-7 space-y-2.5">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <h2 className="font-pixel text-xl m-0">Tugas Hari Ini (±15 menit)</h2>
                        <Badge tone="neutral">Sesuai waktu: {progress.roadmap.weeklyHours}</Badge>
                    </div>
                    <p
                        className="text-xs sm:text-sm m-0"
                        style={{ color: "var(--graphite-secondary)" }}
                    >
                        Fokus langkah kecil agar tidak kewalahan: cukup 1 artikel dan 1 latihan di
                        Level {activeGroup.levelNumber}.
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm list-none p-0 m-0">
                        {todayArticle && (
                            <li className="flex items-center justify-between gap-2 y2k-subpanel px-3 py-2">
                                <span>
                                    1. {todayArticle.title} ({todayArticle.duration})
                                </span>
                                <Badge
                                    tone={
                                        progress.completedMaterialIds.includes(todayArticle.id)
                                            ? "mint"
                                            : "neutral"
                                    }
                                >
                                    {progress.completedMaterialIds.includes(todayArticle.id)
                                        ? "Selesai"
                                        : "Belum"}
                                </Badge>
                            </li>
                        )}
                        {todayExercise && (
                            <li className="flex items-center justify-between gap-2 y2k-subpanel px-3 py-2">
                                <span>
                                    2. {todayExercise.title} ({todayExercise.duration})
                                </span>
                                <Badge
                                    tone={
                                        progress.completedMaterialIds.includes(todayExercise.id)
                                            ? "mint"
                                            : "neutral"
                                    }
                                >
                                    {progress.completedMaterialIds.includes(todayExercise.id)
                                        ? "Selesai"
                                        : "Belum"}
                                </Badge>
                            </li>
                        )}
                    </ul>
                </PixelCard>

                <PixelCard
                    variant="paper"
                    animate={false}
                    className="md:col-span-5 space-y-3 flex flex-col justify-between"
                >
                    <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="font-pixel text-xl m-0">Target Mingguan</h2>
                            <Badge tone="mint" className="tabular-nums">
                                {weeklySessions} / {weeklyTarget} kali
                            </Badge>
                        </div>
                        <p className="text-xs m-0" style={{ color: "var(--graphite-secondary)" }}>
                            Cukup belajar {weeklyTarget} kali seminggu sesuai jadwalmu. Tanpa streak
                            harian — istirahat tidak menghapus progres.
                        </p>
                        <div className="y2k-progress-track">
                            <div
                                className="y2k-progress-fill"
                                style={{
                                    transform: `scaleX(${Math.min(1, weeklySessions / weeklyTarget)})`,
                                }}
                            />
                        </div>
                    </div>

                    <div className="pt-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            fullWidth
                            onClick={triggerInactivitySimulation}
                        >
                            Simulasi: Lama Tidak Aktif (Tawaran Sky)
                        </Button>
                    </div>
                </PixelCard>
            </div>

            {/* Ringkasan Progres 5 Level — Pembingkaian positif + sisa yang jelas */}
            <div className="y2k-panel p-4 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2 text-xs sm:text-sm">
                    <span
                        className="font-semibold tabular-nums"
                        style={{ color: "var(--stapler-ink)" }}
                    >
                        {completedCount > 0
                            ? `${completedCount} materi sudah selesai — tersisa ${Math.max(0, totalItems - completedCount)} materi lagi (${completedLevels}/5 level)`
                            : `0 materi sudah selesai — tersisa ${totalItems} materi di 5 level`}
                    </span>
                    <span
                        className="font-pixel text-lg tabular-nums"
                        style={{ color: "var(--cobalt-primary)" }}
                    >
                        {percent}%
                    </span>
                </div>
                <div className="y2k-progress-track">
                    <div
                        className="y2k-progress-fill"
                        style={{ transform: `scaleX(${progressRatio})` }}
                    />
                </div>
                <p className="text-xs m-0" style={{ color: "var(--graphite-secondary)" }}>
                    {allFiveLevelsDone
                        ? `Semua ${totalItems} materi di 5 level sudah selesai! Tahap 5 (Uji Kompetensi) kini terbuka.`
                        : `${completedCount} materi sudah selesai, tinggal ${Math.max(0, totalItems - completedCount)} materi lagi untuk membuka Tahap 5 (Uji Kompetensi).`}
                </p>
            </div>

            {/* Tab Pilih Level 1-5 */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                    className="flex flex-wrap gap-2"
                    role="tablist"
                    aria-label="Pilih Level Materi"
                >
                    {groups.map((grp, idx) => {
                        const doneInGrp = grp.items.filter((it) =>
                            progress.completedMaterialIds.includes(it.id),
                        ).length;
                        return (
                            <button
                                key={grp.levelId}
                                role="tab"
                                aria-selected={idx === activeLevelIdx}
                                type="button"
                                onClick={() => setActiveLevelIdx(idx)}
                                className="y2k-tab tabular-nums"
                            >
                                Level {grp.levelNumber} ({doneInGrp}/{grp.items.length})
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" size="sm" onClick={handleCompleteLevelQuick}>
                        Tandai Level {activeGroup.levelNumber} Selesai
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => materialService.downloadLevelPdf(activeGroup.dbId || activeGroup.levelId)}
                    >
                        Unduh PDF Level {activeGroup.levelNumber}
                    </Button>
                </div>
            </div>

            {/* Video Pembelajaran Sky (Hermes + FLUX + Gemini TTS, otomatis di-cache per level) */}
            <div ref={videoLessonRef}>
                <LevelVideoLessonPanel
                    levelDbId={activeGroup.dbId || activeGroup.levelId}
                    levelNumber={activeGroup.levelNumber}
                    levelTitle={activeGroup.levelTitle}
                />
            </div>

            {/* Kotak Arahan AI */}
            <div className="y2k-sticky-note p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <Mascot mood="cheering" size={60} />
                <div className="space-y-1">
                    <div className="text-xs font-semibold flex items-center gap-1.5">
                        <StickyNoteIcon className="w-4 h-4" />
                        Langkah berikutnya untukmu (Level {activeGroup.levelNumber})
                    </div>
                    <p className="text-xs sm:text-sm m-0" style={{ color: "var(--stapler-ink)" }}>
                        {activeGroup.aiGuidance}
                    </p>
                </div>
            </div>

            {/* Daftar Item Materi Level Aktif */}
            <div className="space-y-4">
                <SplitHeading as="h2" className="font-pixel text-2xl m-0">
                    {`Level ${activeGroup.levelNumber}: ${activeGroup.levelTitle}`}
                </SplitHeading>

                {activeGroup.items.map((item, idx) => {
                    const isDone = progress.completedMaterialIds.includes(item.id);
                    const meta = TYPE_META[item.type] || TYPE_META.article;
                    const selectedQuiz = quizAnswers[item.id];

                    return (
                        <PixelCard
                            key={item.id}
                            variant={isDone ? "mint" : "paper"}
                            interactive
                            staggerIndex={idx}
                            className="space-y-3"
                        >
                            <div className="flex items-start justify-between gap-3 flex-wrap">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <Badge tone={meta.tone}>{meta.label}</Badge>
                                        <span
                                            className="text-xs tabular-nums"
                                            style={{ color: "var(--pencil-tertiary)" }}
                                        >
                                            {item.duration}
                                        </span>
                                        {isDone && (
                                            <span
                                                className="inline-flex items-center gap-1 text-xs font-semibold"
                                                style={{ color: "var(--stamp-mint-ink)" }}
                                            >
                                                <CheckBadgeIcon className="w-4 h-4" /> Selesai
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="font-pixel text-xl m-0">{item.title}</h3>
                                </div>

                                <Button
                                    variant={isDone ? "ghost" : "mint"}
                                    size="sm"
                                    loading={togglingId === item.id}
                                    onClick={() => handleToggleDone(item.id)}
                                >
                                    {isDone ? "✓ Sudah Selesai" : "Tandai Selesai"}
                                </Button>
                            </div>

                            {item.summary && (
                                <p
                                    className="text-sm m-0"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    {item.summary}
                                </p>
                            )}

                            {item.type === "article" && item.content && (
                                <div className="y2k-subpanel p-3.5 text-xs sm:text-sm whitespace-pre-line">
                                    <div
                                        className="flex items-center gap-1.5 font-semibold mb-1.5"
                                        style={{ color: "var(--cobalt-primary)" }}
                                    >
                                        <DocumentIcon className="w-4 h-4" /> Ringkasan materi
                                    </div>
                                    {item.content}
                                </div>
                            )}

                            {item.type === "video" && (
                                <button
                                    type="button"
                                    className="y2k-monitor p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-2 w-full border-0 cursor-pointer"
                                    onClick={() => videoLessonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                                >
                                    <div
                                        className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg pl-0.5"
                                        style={{
                                            backgroundColor: "var(--cobalt-primary)",
                                            color: "var(--cobalt-on-solid)",
                                        }}
                                    >
                                        ▶
                                    </div>
                                    <div
                                        className="font-pixel text-lg"
                                        style={{ color: "var(--monitor-ink)" }}
                                    >
                                        {item.videoPlaceholderLabel}
                                    </div>
                                    <span
                                        className="text-xs flex items-center gap-1"
                                        style={{ color: "var(--monitor-muted)" }}
                                    >
                                        <ComputerIcon className="w-3.5 h-3.5" /> Klik untuk memutar video
                                    </span>
                                </button>
                            )}

                            {item.type === "exercise" && item.checklist && (
                                <div className="space-y-3">
                                    <ul className="y2k-subpanel space-y-1.5 text-xs sm:text-sm p-3.5 list-disc pl-6 m-0">
                                        {item.checklist.map((step) => (
                                            <li key={step}>{step}</li>
                                        ))}
                                    </ul>

                                    {/* Simpan hasil latihan tiap level sebagai bahan portofolio */}
                                    <form
                                        onSubmit={handleSaveArtifact}
                                        className="y2k-panel p-3.5 space-y-2.5"
                                    >
                                        <div
                                            className="text-xs font-semibold"
                                            style={{ color: "var(--stapler-ink)" }}
                                        >
                                            Simpan hasil latihan Level {activeGroup.levelNumber}{" "}
                                            sebagai bahan portofolio
                                        </div>
                                        <textarea
                                            rows={2}
                                            value={artifactNote}
                                            onChange={(e) => setArtifactNote(e.target.value)}
                                            placeholder="Ringkas apa yang kamu kerjakan pada latihan ini..."
                                            className="y2k-input"
                                        />
                                        <div className="flex flex-col sm:flex-row gap-2">
                                            <input
                                                type="text"
                                                value={artifactLink}
                                                onChange={(e) => setArtifactLink(e.target.value)}
                                                placeholder="Tautan hasil / nama berkas (opsional)"
                                                className="y2k-input flex-1"
                                            />
                                            <Button type="submit" variant="primary" size="sm">
                                                Simpan Bahan Portofolio
                                            </Button>
                                        </div>
                                        {artifactSavedMsg && (
                                            <div
                                                className="text-xs font-semibold"
                                                style={{ color: "var(--stamp-mint-ink)" }}
                                            >
                                                {artifactSavedMsg}
                                            </div>
                                        )}
                                    </form>
                                </div>
                            )}

                            {item.type === "quiz" && item.options && (
                                <div className="y2k-subpanel p-3.5 space-y-2.5">
                                    <div
                                        className="text-sm font-semibold"
                                        style={{ color: "var(--stapler-ink)" }}
                                    >
                                        {item.question}
                                    </div>
                                    <div className="space-y-2">
                                        {item.options.map((opt, optIdx) => {
                                            const picked = selectedQuiz === optIdx;
                                            const isCorrect = optIdx === item.correctIndex;
                                            let optStyle = {
                                                backgroundColor: "var(--ivory-paper)",
                                                color: "var(--stapler-ink)",
                                                boxShadow: "0 0 0 1px var(--hairline-default)",
                                            };
                                            if (picked && isCorrect) {
                                                optStyle = {
                                                    backgroundColor: "var(--stamp-mint-bg)",
                                                    color: "var(--stamp-mint-ink)",
                                                    boxShadow: "0 0 0 1.5px var(--stamp-mint-ink)",
                                                };
                                            } else if (picked && !isCorrect) {
                                                optStyle = {
                                                    backgroundColor: "var(--stamp-blush-bg)",
                                                    color: "var(--stamp-blush-ink)",
                                                    boxShadow: "0 0 0 1.5px var(--stamp-blush-ink)",
                                                };
                                            }
                                            return (
                                                <button
                                                    key={opt}
                                                    type="button"
                                                    onClick={() => handleQuizPick(item, optIdx)}
                                                    style={optStyle}
                                                    className="w-full min-h-[42px] text-left px-3.5 py-2 rounded-[7px] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                                                >
                                                    {opt}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {selectedQuiz !== undefined && (
                                        <div
                                            className="text-xs font-semibold"
                                            style={{
                                                color:
                                                    selectedQuiz === item.correctIndex
                                                        ? "var(--stamp-mint-ink)"
                                                        : "var(--stamp-blush-ink)",
                                            }}
                                        >
                                            {selectedQuiz === item.correctIndex
                                                ? "Jawaban tepat. Kamu bisa klik Tandai Selesai."
                                                : "Jawaban kurang tepat. Lihat tawaran penjelasan cara lain dari Sky di atas."}
                                        </div>
                                    )}
                                </div>
                            )}
                        </PixelCard>
                    );
                })}
            </div>

            {/* Materi Singkat Opsional: Cara Bekerja Bareng AI */}
            <PixelCard variant="lavender" animate={false} className="space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <Badge tone="neutral">Materi Opsional</Badge>
                            <span
                                className="text-xs tabular-nums"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                {AI_COLLAB_OPTIONAL_MODULE.duration}
                            </span>
                        </div>
                        <h3 className="font-pixel text-xl m-0">
                            {AI_COLLAB_OPTIONAL_MODULE.title}
                        </h3>
                    </div>
                    <Button
                        variant={progress.optionalAiModuleDone ? "ghost" : "primary"}
                        size="sm"
                        onClick={toggleOptionalAiModule}
                    >
                        {progress.optionalAiModuleDone ? "✓ Sudah Dibaca" : "Tandai Dibaca"}
                    </Button>
                </div>

                <p
                    className="text-xs sm:text-sm m-0"
                    style={{ color: "var(--graphite-secondary)" }}
                >
                    {AI_COLLAB_OPTIONAL_MODULE.summary}
                </p>

                <ul
                    className="list-disc pl-5 text-xs sm:text-sm space-y-1 m-0"
                    style={{ color: "var(--stapler-ink)" }}
                >
                    {AI_COLLAB_OPTIONAL_MODULE.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                    ))}
                </ul>
            </PixelCard>

            {/* Aksi Lanjut ke Tahap 5 */}
            <div
                className="pt-4 flex flex-wrap items-center justify-between gap-3"
                style={{ borderTop: "1px solid var(--hairline-subtle)" }}
            >
                <Button variant="ghost" onClick={() => navigate("/roadmap")}>
                    Kembali ke Roadmap
                </Button>
                <Button
                    variant="primary"
                    size="lg"
                    disabled={!allFiveLevelsDone}
                    onClick={() => navigate("/validation-2")}
                >
                    {allFiveLevelsDone
                        ? "Lanjut ke Tahap 5: Uji Kompetensi"
                        : `Selesaikan Semua 5 Level (${completedLevels}/5)`}
                </Button>
            </div>
        </div>
    );
}
