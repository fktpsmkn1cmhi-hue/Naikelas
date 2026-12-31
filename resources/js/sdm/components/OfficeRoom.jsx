import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useApp } from "../context/AppContext";
import {
    BriefcaseIcon,
    CheckBadgeIcon,
    ComputerIcon,
    DocumentIcon,
    FolderIcon,
    StickyNoteIcon,
} from "./OfficeIcons";
import {
    countFullLevels,
    ChatIcon,
    TrophyIcon,
    OfficePanel,
    MaterialsPanel,
    RoadmapDocumentPanel,
    MailPanel,
    ChatPanel,
    ProgressPanel,
    TasksPanel,
} from "./office/OfficePanels";
import { loadOfficeState, saveOfficeState, DEFAULT_STICKY_TASKS } from "./office/officeStorage";
import { BINDERS, BinderModal } from "./office/InteractiveCabinet";
import { WhiteboardFullscreenModal } from "./office/InteractiveWhiteboard";
import Button from "./Button";
import "./OfficeRoom.css";

const CANVAS_W = 800;
const CANVAS_H = 450;
const ASSET_BASE = "/aset/kantor";

const DEFAULT_LEVELS = [
    {
        id: "lvl-1",
        level: 1,
        short: "HTML/CSS",
        title: "Fondasi HTML & CSS",
        skills: ["Struktur HTML", "Semantik", "CSS dasar", "Box model"],
    },
    {
        id: "lvl-2",
        level: 2,
        short: "Responsif",
        title: "Layout Responsif",
        skills: ["Flexbox", "CSS Grid", "Media query", "Mobile first"],
    },
    {
        id: "lvl-3",
        level: 3,
        short: "JavaScript",
        title: "JavaScript Dasar",
        skills: ["Variabel", "DOM", "Event", "Fetch data"],
    },
    {
        id: "lvl-4",
        level: 4,
        short: "Git",
        title: "Git & Proyek Mini",
        skills: ["Init & Commit", "Branch", "Pull Request", "Deploy"],
    },
    {
        id: "lvl-5",
        level: 5,
        short: "Tes Teknis",
        title: "Kesiapan Kerja",
        skills: ["CV & Portofolio", "Simulasi Tes", "Interview", "Evaluasi"],
    },
];

const BINDER_POSITIONS = [
    { id: "survei", file: "binder-survei.png", x: 34, y: 216, w: 29, h: 118, z: 4 },
    { id: "roadmap", file: "binder-roadmap.png", x: 66, y: 216, w: 29, h: 118, z: 5 },
    { id: "materi", file: "binder-materi.png", x: 98, y: 216, w: 29, h: 118, z: 6 },
    { id: "porto", file: "binder-porto.png", x: 130, y: 216, w: 29, h: 118, z: 7 },
    { id: "loker", file: "binder-loker.png", x: 162, y: 216, w: 29, h: 118, z: 8 },
];

const STICKY_ASSETS = [
    { file: "catatan-kuning.png", x: 300, y: 370, w: 87, h: 68, z: 20 },
    { file: "catatan-hijau.png", x: 394, y: 374, w: 87, h: 68, z: 21 },
    { file: "catatan-pink.png", x: 488, y: 369, w: 87, h: 68, z: 22 },
];

const BREAK_MESSAGES = [
    "Istirahat 2 menit: minum air putih dan regangkan bahu dulu.",
    "Istirahatkan mata 20 detik sebelum lanjut ke topik berikutnya.",
    "Satu teguk hangat biar fokus lagi. Progres kecil tiap hari jauh lebih kuat!",
];

function shortLevelName(lvl, idx) {
    if (lvl.short) return lvl.short;
    const words = (lvl.title || `Level ${idx + 1}`).split(" ");
    return words.slice(0, 2).join(" ");
}

function getKokoSpeech(progress, validatedCount) {
    if (!progress.roadmap) return "Yuk mulai Survei AI dulu!";
    if (!progress.roadmap.approved) return "Ini draf dariku. Kamu yang memutuskan!";
    if (validatedCount >= 5 && !progress.validationResult?.passed)
        return "Semua level beres! Siap Uji Kompetensi.";
    if (progress.validationResult?.passed) return "Lulus! Cek amplop lowongan vendor.";
    return `Progresmu ${validatedCount}/5 level. Lanjut pelan-pelan!`;
}

function getPrimaryAction(progress, validatedCount) {
    if (!progress.roadmap) {
        return {
            key: "survey",
            label: "Mulai Survei AI",
            desc: "Kenali skill dan target kariermu agar roadmap 5 level tersusun.",
        };
    }
    if (!progress.roadmap.approved) {
        return {
            key: "roadmap",
            label: "Tinjau & Cap Dokumen Roadmap",
            desc: "Beri cap SETUJU untuk mulai belajar atau REVISI untuk menyesuaikan jadwal.",
        };
    }
    if (validatedCount < 5 && progress.completedMaterialIds.length < 20) {
        return {
            key: "materials",
            label: "Lanjutkan Materi di Laptop",
            desc: "Selesaikan materi 5 level secara berurutan untuk membuka Uji Kompetensi.",
        };
    }
    if (!progress.validationResult?.passed) {
        return {
            key: "whiteboard",
            label: "Cek Kesiapan & Uji Kompetensi",
            desc: "Pastikan seluruh 5 level tervalidasi sebelum mengambil Uji Kompetensi.",
        };
    }
    return {
        key: "mail",
        label: "Buka Amplop Lowongan Vendor",
        desc: "Kamu sudah lulus uji. Cek daftar vendor lowongan yang cocok dengan skill-mu.",
    };
}

export default function OfficeRoom() {
    const { progress, user, loading, completeAllInLevel } = useApp();
    const navigate = useNavigate();
    const reduce = useReducedMotion();

    const [officeState, setOfficeState] = useState(() => loadOfficeState());
    const { tasks, checkedTopics, validatedLevels, nightMode } = officeState;

    useEffect(() => {
        saveOfficeState(officeState);
    }, [officeState]);

    // Skalakan kanvas 800 x 450 secara utuh memakai ResizeObserver
    const stageWrapperRef = useRef(null);
    const [canvasScale, setCanvasScale] = useState(1);

    useEffect(() => {
        const el = stageWrapperRef.current;
        if (!el) return undefined;
        const updateScale = () => {
            const w = el.clientWidth;
            if (w > 0) setCanvasScale(w / CANVAS_W);
        };
        updateScale();
        const ro = new ResizeObserver(updateScale);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const [activePanel, setActivePanel] = useState(null);
    const [activeBinder, setActiveBinder] = useState(null);
    const [whiteboardOpen, setWhiteboardOpen] = useState(false);
    const [newJobCount, setNewJobCount] = useState(2);
    const [mugToast, setMugToast] = useState("");
    const [lockedNotice, setLockedNotice] = useState("");
    const [successBanner, setSuccessBanner] = useState("");
    const [errorBanner, setErrorBanner] = useState("");
    const [undoTask, setUndoTask] = useState(null);
    const [addingNote, setAddingNote] = useState(false);
    const [newNoteText, setNewNoteText] = useState("");

    const mugTimerRef = useRef(null);
    const lockedTimerRef = useRef(null);
    const successTimerRef = useRef(null);
    const undoTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            clearTimeout(mugTimerRef.current);
            clearTimeout(lockedTimerRef.current);
            clearTimeout(successTimerRef.current);
            clearTimeout(undoTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!activeBinder && !addingNote) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") {
                setActiveBinder(null);
                setAddingNote(false);
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [activeBinder, addingNote]);

    const levels = progress.roadmap?.levels?.length
        ? progress.roadmap.levels.slice(0, 5)
        : DEFAULT_LEVELS;
    const totalMaterials = levels.length * 4;
    const completedCount = progress.completedMaterialIds.length;
    const fullLevelsFromMaterials = countFullLevels(
        progress.roadmap?.levels || [],
        progress.completedMaterialIds,
    );
    const fullLevels = Math.max(fullLevelsFromMaterials, validatedLevels.length);
    const activeLevelIdx = Math.min(4, fullLevels);
    const activeLevel = levels[activeLevelIdx] || levels[0];
    const activeLevelTopics =
        Array.isArray(activeLevel.skills) && activeLevel.skills.length
            ? activeLevel.skills.slice(0, 4)
            : ["Artikel Inti", "Video Praktik", "Latihan Mandiri", "Kuis Singkat"];
    const materialPercent = totalMaterials
        ? Math.round((completedCount / totalMaterials) * 100)
        : 0;
    const portfolioUnlocked =
        totalMaterials > 0 &&
        completedCount >= totalMaterials &&
        Boolean(progress.validationResult?.passed);
    const activeTasks = tasks.filter((t) => t.status === "active");

    const primaryAction = getPrimaryAction(progress, fullLevels);
    const kokoSpeech = getKokoSpeech(progress, fullLevels);
    const whiteboardTitle =
        progress.roadmap?.careerGoal || progress.roadmap?.trackName || "Junior Web";

    const showSuccess = (msg) => {
        setSuccessBanner(msg);
        clearTimeout(successTimerRef.current);
        successTimerRef.current = setTimeout(() => setSuccessBanner(""), 3500);
    };

    const openPanel = (name) => {
        if (name === "mail") setNewJobCount(0);
        setActivePanel(name);
    };

    const closePanel = () => setActivePanel(null);

    const openMaterials = () => {
        closePanel();
        navigate("/materials");
    };

    const handleBinderClick = (binderId) => {
        const binder = BINDERS.find((b) => b.id === binderId);
        if (!binder) return;
        if (binder.requiresUnlock && !portfolioUnlocked) {
            setLockedNotice("Binder Porto terbuka setelah 5 level materi & Uji Kompetensi lulus.");
            clearTimeout(lockedTimerRef.current);
            lockedTimerRef.current = setTimeout(() => setLockedNotice(""), 3200);
            return;
        }
        setActiveBinder(binder);
    };

    const handleToggleLamp = () => {
        setOfficeState((prev) => ({ ...prev, nightMode: !prev.nightMode }));
    };

    const handleClickMug = () => {
        const msg = BREAK_MESSAGES[Math.floor(Math.random() * BREAK_MESSAGES.length)];
        setMugToast(msg);
        clearTimeout(mugTimerRef.current);
        mugTimerRef.current = setTimeout(() => setMugToast(""), 3600);
    };

    const handleToggleTopic = (topicKey) => {
        setOfficeState((prev) => ({
            ...prev,
            checkedTopics: {
                ...prev.checkedTopics,
                [topicKey]: !prev.checkedTopics[topicKey],
            },
        }));
    };

    const handleValidateLevel = (lvlNum) => {
        setOfficeState((prev) => ({
            ...prev,
            validatedLevels: prev.validatedLevels.includes(lvlNum)
                ? prev.validatedLevels
                : [...prev.validatedLevels, lvlNum],
        }));

        // Keputusan #1: Sinkronkan validasi level Whiteboard ke AppContext
        const targetLevel = (progress.roadmap?.levels || []).find((l) => l.level === lvlNum);
        if (targetLevel) {
            const itemIds = [
                `${targetLevel.id}-art`,
                `${targetLevel.id}-vid`,
                `${targetLevel.id}-lab`,
                `${targetLevel.id}-quiz`,
            ];
            completeAllInLevel(targetLevel.id, itemIds, totalMaterials);
        }

        showSuccess(`Level ${lvlNum} berhasil divalidasi & disinkronkan ke progres materi!`);
    };

    const completeTask = (id) => {
        const target = tasks.find((t) => t.id === id);
        if (!target) return;
        setOfficeState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status: "trash" } : t)),
        }));
        setUndoTask(target);
        clearTimeout(undoTimerRef.current);
        undoTimerRef.current = setTimeout(() => setUndoTask(null), 5000);
    };

    const handleUndoTask = () => {
        if (!undoTask) return;
        setOfficeState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === undoTask.id ? { ...t, status: "active" } : t)),
        }));
        setUndoTask(null);
    };

    const handleAddNote = (e) => {
        e.preventDefault();
        const text = newNoteText.trim();
        if (!text) return;
        const item = {
            id: `task-${Date.now()}`,
            title: text,
            detail: "Catatan pribadi di meja kerja.",
            tag: "Catatan",
            time: "Hari ini",
            status: "active",
        };
        setOfficeState((prev) => ({ ...prev, tasks: [item, ...prev.tasks] }));
        setNewNoteText("");
        setAddingNote(false);
        showSuccess("Catatan baru ditambahkan.");
    };

    const moveTask = (id, status) => {
        setOfficeState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        }));
    };

    const removeTask = (id) => {
        setOfficeState((prev) => ({
            ...prev,
            tasks: prev.tasks.filter((t) => t.id !== id),
        }));
    };

    const resetTasks = () => {
        setOfficeState((prev) => ({
            ...prev,
            tasks: DEFAULT_STICKY_TASKS.map((t) => ({ ...t })),
        }));
    };

    const triggerPrimaryAction = () => {
        if (primaryAction.key === "survey") navigate("/survey");
        else if (primaryAction.key === "roadmap") openPanel("roadmap");
        else if (primaryAction.key === "materials") openPanel("materials");
        else if (primaryAction.key === "whiteboard") setWhiteboardOpen(true);
        else openPanel("mail");
    };

    const panelConfig = {
        materials: {
            title: "Laptop: Materi & Latihan",
            icon: <ComputerIcon className="h-5 w-5" />,
            content: (
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#33202E]/15">
                        <span className="text-xs font-semibold text-[#5C4956]">
                            Layar Laptop Aktif
                        </span>
                        <Button variant="ghost" size="sm" onClick={closePanel}>
                            ← Kembali ke Meja
                        </Button>
                    </div>
                    <MaterialsPanel
                        progress={progress}
                        onClose={closePanel}
                        onOpenMaterials={openMaterials}
                    />
                </div>
            ),
        },
        roadmap: {
            title: "Dokumen Roadmap: Cap SETUJU / REVISI",
            icon: <DocumentIcon className="h-5 w-5" />,
            content: (
                <RoadmapDocumentPanel
                    progress={progress}
                    onClose={closePanel}
                    onNavigate={navigate}
                />
            ),
        },
        mail: {
            title: "Amplop: Lowongan Kerja Vendor",
            icon: <BriefcaseIcon className="h-5 w-5" />,
            content: <MailPanel onClose={closePanel} onNavigate={navigate} />,
        },
        chat: {
            title: "Sky: Asisten Meja Kerja",
            icon: <ChatIcon className="h-5 w-5" />,
            content: <ChatPanel progress={progress} onClose={closePanel} />,
        },
        progress: {
            title: "Lemari Piala, Sertifikat & Tanaman",
            icon: <TrophyIcon className="h-5 w-5" />,
            content: (
                <ProgressPanel progress={progress} onClose={closePanel} onNavigate={navigate} />
            ),
        },
        tasks: {
            title: "Sticky Notes: Tugas Hari Ini",
            icon: <StickyNoteIcon className="h-5 w-5" />,
            content: (
                <TasksPanel
                    tasks={tasks}
                    onComplete={completeTask}
                    onMove={moveTask}
                    onRemove={removeTask}
                    onReset={resetTasks}
                    onClose={closePanel}
                    onNavigate={navigate}
                />
            ),
        },
    };

    const active = activePanel ? panelConfig[activePanel] : null;
    const scaledHeight = Math.round(CANVAS_H * canvasScale);

    if (loading) {
        return (
            <div className="px-state-box" role="status" aria-live="polite">
                <div className="px-heading text-xl">Menyiapkan ruang kantor...</div>
            </div>
        );
    }

    const mobileCards = [
        {
            key: "roadmap",
            title: "Dokumen Roadmap",
            sub: progress.roadmap?.approved ? "Cap SETUJU aktif" : "Beri cap SETUJU / REVISI",
            icon: <CheckBadgeIcon className="h-5 w-5" />,
            onClick: () => openPanel("roadmap"),
        },
        {
            key: "whiteboard",
            title: "Whiteboard 5 Level",
            sub: `${fullLevels}/5 level selesai`,
            icon: <DocumentIcon className="h-5 w-5" />,
            onClick: () => setWhiteboardOpen(true),
        },
        {
            key: "materials",
            title: "Laptop Materi",
            sub: `Progres ${materialPercent}%`,
            icon: <ComputerIcon className="h-5 w-5" />,
            onClick: () => openPanel("materials"),
        },
        {
            key: "mail",
            title: "Amplop Lowongan",
            sub: newJobCount > 0 ? `${newJobCount} lowongan baru` : "Daftar vendor lowongan",
            icon: <BriefcaseIcon className="h-5 w-5" />,
            onClick: () => openPanel("mail"),
        },
        {
            key: "tasks",
            title: "Sticky Note Tugas",
            sub: `${activeTasks.length} tugas aktif`,
            icon: <StickyNoteIcon className="h-5 w-5" />,
            onClick: () => openPanel("tasks"),
        },
        {
            key: "chat",
            title: "Tanya Sky",
            sub: "Bantuan karier kantor",
            icon: <ChatIcon className="h-5 w-5" />,
            onClick: () => openPanel("chat"),
        },
        {
            key: "progress",
            title: "Lemari Piala & Tanaman",
            sub: `${fullLevels}/5 level selesai`,
            icon: <TrophyIcon className="h-5 w-5" />,
            onClick: () => openPanel("progress"),
        },
        {
            key: "lamp",
            title: "Lampu Meja",
            sub: nightMode ? "Mode Malam" : "Mode Pagi",
            icon: <FolderIcon className="h-5 w-5" />,
            onClick: handleToggleLamp,
        },
    ];

    return (
        <div className="px-room-shell" aria-label="Ruang kantor pixel interaktif Naikelas">
            {errorBanner && (
                <div role="alert" className="px-banner is-error mb-3">
                    <span>{errorBanner}</span>
                    <Button variant="danger" size="sm" onClick={() => setErrorBanner("")}>
                        Coba Lagi
                    </Button>
                </div>
            )}

            {successBanner && (
                <div role="status" aria-live="polite" className="px-banner is-success mb-3">
                    <span>✓ {successBanner}</span>
                </div>
            )}

            {!progress.roadmap && (
                <div className="px-banner is-empty mb-3">
                    <div>
                        <strong className="px-heading text-base block">
                            Belum ada roadmap tersusun
                        </strong>
                        <span className="text-xs">
                            Mulai Survei AI agar whiteboard dan dokumen roadmap terisi data milikmu.
                        </span>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => navigate("/survey")}>
                        Mulai Survei AI
                    </Button>
                </div>
            )}

            {/* ====================================================================
          KANVAS PNG 800 x 450 PX — SESUAI posisi.json, TANPA OVERLAY/FILTER
          ==================================================================== */}
            <div
                ref={stageWrapperRef}
                className="px-stage-wrapper"
                style={{ height: `${scaledHeight}px` }}
            >
                <div
                    className="px-canvas-800"
                    style={{
                        width: CANVAS_W,
                        height: CANVAS_H,
                        transform: `scale(${canvasScale})`,
                    }}
                >
                    {/* z:1 — latar.png (0, 0, 800, 450) */}
                    <img
                        src={`${ASSET_BASE}/latar.png`}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="px-sprite"
                        style={{ left: 0, top: 0, width: 800, height: 450, zIndex: 1 }}
                    />

                    {/* z:2 — lemari.png (22, 198, 189, 222) — klik laci bawah buka piala/sertifikat */}
                    <button
                        type="button"
                        onClick={() => openPanel("progress")}
                        aria-label="Lemari arsip dan laci piala sertifikat"
                        className="px-obj-static"
                        style={{ left: 22, top: 198, width: 189, height: 222, zIndex: 2 }}
                    >
                        <img
                            src={`${ASSET_BASE}/lemari.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                    </button>

                    {/* z:3 — tanaman.png (150, 156, 45, 44) */}
                    <button
                        type="button"
                        onClick={() => openPanel("progress")}
                        aria-label={`Tanaman progres (${fullLevels} dari 5 level)`}
                        className="px-obj-btn"
                        style={{ left: 150, top: 156, width: 45, height: 44, zIndex: 3 }}
                    >
                        <span className="px-tooltip">Tanaman Progres ({fullLevels}/5)</span>
                        <img
                            src={`${ASSET_BASE}/tanaman.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                    </button>

                    {/* z:4..8 — 5 Binder Pastel */}
                    {BINDER_POSITIONS.map((b) => {
                        const binderMeta = BINDERS.find((item) => item.id === b.id);
                        const isLocked = b.id === "porto" && !portfolioUnlocked;
                        const isPrimary = primaryAction.key === "survey" && b.id === "survei";
                        return (
                            <button
                                key={b.id}
                                type="button"
                                onClick={() => handleBinderClick(b.id)}
                                aria-label={
                                    isLocked
                                        ? "Binder Porto (terkunci)"
                                        : `Buka Binder ${binderMeta?.label || b.id}`
                                }
                                className={`px-obj-btn ${isPrimary ? "is-primary-obj" : ""}`}
                                style={{
                                    left: b.x,
                                    top: b.y,
                                    width: b.w,
                                    height: b.h,
                                    zIndex: b.z,
                                }}
                            >
                                {isPrimary && <span className="px-primary-tag">Mulai</span>}
                                <span className="px-tooltip">
                                    {isLocked ? "Porto (Terkunci)" : `Binder ${binderMeta?.label}`}
                                </span>
                                <img
                                    src={`${ASSET_BASE}/${b.file}`}
                                    alt=""
                                    draggable={false}
                                    className="px-img-fill"
                                />
                            </button>
                        );
                    })}

                    {/* z:9 — gembok.png (137, 288, 15, 21) hanya saat Porto terkunci */}
                    {!portfolioUnlocked && (
                        <img
                            src={`${ASSET_BASE}/gembok.png`}
                            alt="Portofolio terkunci"
                            draggable={false}
                            className="px-sprite pointer-events-none"
                            style={{ left: 137, top: 288, width: 15, height: 21, zIndex: 9 }}
                        />
                    )}

                    {/* z:10 — whiteboard.png (216, 20, 409, 225) + konten roadmap asli */}
                    <button
                        type="button"
                        onClick={() => setWhiteboardOpen(true)}
                        aria-label="Whiteboard Roadmap 5 Level — klik untuk membuka penuh dan mencentang topik"
                        className={`px-obj-btn px-wb-btn ${primaryAction.key === "whiteboard" ? "is-primary-obj" : ""}`}
                        style={{ left: 216, top: 20, width: 409, height: 225, zIndex: 10 }}
                    >
                        {primaryAction.key === "whiteboard" && (
                            <span className="px-primary-tag">Fokus</span>
                        )}
                        <span className="px-tooltip is-below">
                            Whiteboard Roadmap (Klik untuk detail)
                        </span>
                        <img
                            src={`${ASSET_BASE}/whiteboard.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />

                        <div className="px-wb-content" aria-hidden="true">
                            <div className="px-wb-row-top">
                                <span className="px-wb-title-text">Roadmap: {whiteboardTitle}</span>
                                <span className="px-wb-step-text">
                                    Level {activeLevelIdx + 1} dari 5
                                </span>
                            </div>

                            <div className="px-wb-nodes">
                                {levels.map((lvl, idx) => {
                                    const lvlNum = lvl.level || idx + 1;
                                    const isDone = validatedLevels.includes(lvlNum);
                                    const isActive = idx === activeLevelIdx;
                                    return (
                                        <div key={lvl.id || lvlNum} className="px-wb-node-item">
                                            <span
                                                className={`px-wb-circle ${isDone ? "is-done" : isActive ? "is-active" : ""}`}
                                            >
                                                {isDone ? "✓" : lvlNum}
                                            </span>
                                            <span
                                                className={`px-wb-node-label ${isActive ? "is-active" : ""}`}
                                            >
                                                {shortLevelName(lvl, idx)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="px-wb-active-box">
                                <div className="px-wb-active-title">
                                    Sekarang: {activeLevel.title}
                                </div>
                                <div className="px-wb-active-topics">
                                    {activeLevelTopics.map((topic, tIdx) => {
                                        const checked = Boolean(
                                            checkedTopics[
                                                `${activeLevel.level || activeLevelIdx + 1}-${tIdx}`
                                            ],
                                        );
                                        return (
                                            <span key={topic} className="px-wb-active-topic">
                                                <span
                                                    className={`px-wb-mini-chk ${checked ? "is-on" : ""}`}
                                                >
                                                    {checked ? "✓" : ""}
                                                </span>
                                                <span
                                                    className={
                                                        checked ? "line-through opacity-60" : ""
                                                    }
                                                >
                                                    {topic}
                                                </span>
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </button>

                    {/* z:11 — Sky dashboard.png (diperbesar agar lebih jelas di dashboard) */}
                    <button
                        type="button"
                        onClick={() => openPanel("chat")}
                        aria-label={`Sky: ${kokoSpeech} — klik untuk membuka chat`}
                        className="px-obj-btn"
                        style={{ left: 622, top: 118, width: 168, height: 242, zIndex: 11 }}
                    >
                        <span className="px-tooltip">Chat Sky</span>
                        <img
                            src="/maskot/dashboard.png"
                            alt="Sky"
                            draggable={false}
                            className="px-img-fill object-contain object-bottom"
                        />
                    </button>

                    {/* z:12 — balon.png (dinaikkan sedikit agar tidak menutupi kepala Sky) */}
                    <div
                        className="px-balon-wrap"
                        style={{ left: 624, top: 38, width: 164, height: 78, zIndex: 12 }}
                        aria-hidden="true"
                    >
                        <img
                            src={`${ASSET_BASE}/balon.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                        <span className="px-balon-text">{kokoSpeech}</span>
                    </div>

                    {/* z:13 — meja.png (214, 314, 576, 131) */}
                    <img
                        src={`${ASSET_BASE}/meja.png`}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="px-sprite pointer-events-none"
                        style={{ left: 214, top: 314, width: 576, height: 131, zIndex: 13 }}
                    />

                    {/* z:14 — lampu.png (224, 248, 59, 103) */}
                    <button
                        type="button"
                        onClick={handleToggleLamp}
                        aria-pressed={nightMode}
                        aria-label={
                            nightMode
                                ? "Matikan mode malam lampu meja"
                                : "Nyalakan mode malam lampu meja"
                        }
                        className="px-obj-btn"
                        style={{ left: 224, top: 248, width: 59, height: 103, zIndex: 14 }}
                    >
                        <span className="px-tooltip">
                            {nightMode ? "Lampu: Mode Pagi" : "Lampu: Mode Malam"}
                        </span>
                        <img
                            src={`${ASSET_BASE}/lampu.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                    </button>

                    {/* z:15 — laptop.png (298, 256, 165, 105) */}
                    <button
                        type="button"
                        onClick={() => openPanel("materials")}
                        aria-label={`Laptop Materi (${materialPercent}% selesai)`}
                        className={`px-obj-btn ${primaryAction.key === "materials" ? "is-primary-obj" : ""}`}
                        style={{ left: 298, top: 256, width: 165, height: 105, zIndex: 15 }}
                    >
                        {primaryAction.key === "materials" && (
                            <span className="px-primary-tag">Fokus</span>
                        )}
                        <span className="px-tooltip">Laptop: Materi ({materialPercent}%)</span>
                        <img
                            src={`${ASSET_BASE}/laptop.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                        <div className="px-laptop-screen-text" aria-hidden="true">
                            <span className="px-laptop-sub">Materi Level {activeLevelIdx + 1}</span>
                            <span className="px-laptop-main">
                                {shortLevelName(activeLevel, activeLevelIdx)}
                            </span>
                            <span className="px-laptop-cta">Buka</span>
                        </div>
                    </button>

                    {/* z:16 — dokumen.png (478, 258, 143, 111) */}
                    <button
                        type="button"
                        onClick={() => openPanel("roadmap")}
                        aria-label="Dokumen Roadmap — klik untuk memberi cap SETUJU atau REVISI"
                        className={`px-obj-btn ${primaryAction.key === "roadmap" ? "is-primary-obj" : ""}`}
                        style={{ left: 478, top: 258, width: 143, height: 111, zIndex: 16 }}
                    >
                        {primaryAction.key === "roadmap" && (
                            <span className="px-primary-tag">Fokus</span>
                        )}
                        <span className="px-tooltip">Dokumen Roadmap (Cap SETUJU/REVISI)</span>
                        <img
                            src={`${ASSET_BASE}/dokumen.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                        <div className="px-doc-overlay" aria-hidden="true">
                            <span className="px-doc-title">Draf Roadmap</span>
                            <span className="px-doc-sub">5 level, {totalMaterials} topik</span>
                            <div className="px-doc-pills">
                                <span className="px-doc-pill is-green">
                                    {progress.roadmap?.approved ? "✓ Setuju" : "Setuju"}
                                </span>
                                <span className="px-doc-pill is-pink">Revisi</span>
                            </div>
                        </div>
                    </button>

                    {/* z:17 — stempel.png (622, 300, 33, 55) */}
                    <button
                        type="button"
                        onClick={() => openPanel("roadmap")}
                        aria-label="Stempel SETUJU / REVISI"
                        className="px-obj-btn px-hit-pad"
                        style={{ left: 622, top: 300, width: 33, height: 55, zIndex: 17 }}
                    >
                        <span className="px-tooltip">Cap Stempel</span>
                        <img
                            src={`${ASSET_BASE}/stempel.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                    </button>

                    {/* z:18 — mug.png (664, 288, 39, 52) */}
                    <button
                        type="button"
                        onClick={handleClickMug}
                        aria-label="Mug kopi — klik untuk pengingat istirahat"
                        className="px-obj-btn px-hit-pad"
                        style={{ left: 664, top: 288, width: 39, height: 52, zIndex: 18 }}
                    >
                        <span className="px-tooltip">Mug: Istirahat</span>
                        <img
                            src={`${ASSET_BASE}/mug.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                    </button>

                    {/* z:19 — amplop.png (722, 338, 55, 35) */}
                    <button
                        type="button"
                        onClick={() => openPanel("mail")}
                        aria-label={
                            newJobCount > 0
                                ? `Amplop Lowongan (${newJobCount} baru)`
                                : "Amplop Lowongan"
                        }
                        className={`px-obj-btn px-hit-pad ${primaryAction.key === "mail" ? "is-primary-obj" : ""}`}
                        style={{ left: 722, top: 338, width: 55, height: 35, zIndex: 19 }}
                    >
                        {primaryAction.key === "mail" && (
                            <span className="px-primary-tag">Fokus</span>
                        )}
                        <span className="px-tooltip">Amplop Lowongan Vendor</span>
                        {newJobCount > 0 && <span className="px-badge-count">{newJobCount}</span>}
                        <img
                            src={`${ASSET_BASE}/amplop.png`}
                            alt=""
                            draggable={false}
                            className="px-img-fill"
                        />
                    </button>

                    {/* z:20..22 — 3 Sticky Note PNG (catatan-kuning, catatan-hijau, catatan-pink) */}
                    {STICKY_ASSETS.map((asset, idx) => {
                        const task = activeTasks[idx];
                        return (
                            <button
                                key={asset.file}
                                type="button"
                                onClick={() => (task ? openPanel("tasks") : setAddingNote(true))}
                                aria-label={task ? `Tugas: ${task.title}` : "Tambah catatan tugas"}
                                className="px-obj-btn px-sticky-png-btn"
                                style={{
                                    left: asset.x,
                                    top: asset.y,
                                    width: asset.w,
                                    height: asset.h,
                                    zIndex: asset.z,
                                }}
                            >
                                <span className="px-tooltip">
                                    {task ? `Tugas: ${task.title}` : "Tambah Tugas"}
                                </span>
                                <img
                                    src={`${ASSET_BASE}/${asset.file}`}
                                    alt=""
                                    draggable={false}
                                    className="px-img-fill"
                                />
                                <span className="px-sticky-png-text" aria-hidden="true">
                                    {task ? task.title : "+ Tambah"}
                                </span>
                            </button>
                        );
                    })}

                    {/* Mode malam sederhana (hanya aktif saat lampu diklik, tidak ada kotak/dithering gelap di mode pagi) */}
                    {nightMode && <div className="px-night-tint" aria-hidden="true" />}
                </div>

                {/* Toast Mug / Porto Terkunci / Undo */}
                <AnimatePresence>
                    {(mugToast || lockedNotice) && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            role="status"
                            aria-live="polite"
                            className="px-toast"
                        >
                            <span>{mugToast ? `☕ ${mugToast}` : lockedNotice}</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {undoTask && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            role="status"
                            aria-live="polite"
                            className="px-toast"
                        >
                            <span>Tugas &ldquo;{undoTask.title}&rdquo; selesai.</span>
                            <button type="button" onClick={handleUndoTask} className="px-undo-btn">
                                Batalkan
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* MODAL BINDER */}
            <AnimatePresence>
                {activeBinder && (
                    <BinderModal
                        binder={activeBinder}
                        progress={progress}
                        user={user}
                        onClose={() => setActiveBinder(null)}
                        onNavigate={navigate}
                    />
                )}
            </AnimatePresence>

            {/* MODAL WHITEBOARD */}
            <AnimatePresence>
                {whiteboardOpen && (
                    <WhiteboardFullscreenModal
                        open={whiteboardOpen}
                        progress={progress}
                        checkedTopics={checkedTopics}
                        validatedLevels={validatedLevels}
                        onToggleTopic={handleToggleTopic}
                        onValidateLevel={handleValidateLevel}
                        onClose={() => setWhiteboardOpen(false)}
                        onNavigate={navigate}
                    />
                )}
            </AnimatePresence>

            {/* MODAL TAMBAH STICKY NOTE */}
            <AnimatePresence>
                {addingNote && (
                    <div
                        className="px-modal-backdrop"
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget) setAddingNote(false);
                        }}
                    >
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-label="Tambah sticky note tugas"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reduce ? 0.1 : 0.18 }}
                            className="px-panel max-w-md"
                        >
                            <div className="px-panel-head">
                                <h2 className="px-heading text-xl m-0">Tambah Sticky Note</h2>
                                <button
                                    type="button"
                                    onClick={() => setAddingNote(false)}
                                    aria-label="Tutup"
                                    className="px-close-btn"
                                >
                                    ×
                                </button>
                            </div>
                            <form onSubmit={handleAddNote} className="p-4 space-y-3">
                                <label
                                    htmlFor="px-new-note"
                                    className="block text-xs font-semibold"
                                >
                                    Tulis tugas singkat:
                                </label>
                                <input
                                    id="px-new-note"
                                    type="text"
                                    maxLength={50}
                                    value={newNoteText}
                                    onChange={(e) => setNewNoteText(e.target.value)}
                                    placeholder="Contoh: Latihan layout responsif"
                                    className="y2k-input"
                                    autoFocus
                                    required
                                />
                                <div className="flex justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setAddingNote(false)}
                                    >
                                        Batal
                                    </Button>
                                    <Button type="submit" variant="primary">
                                        Simpan
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* MODAL PANEL STANDAR */}
            <AnimatePresence>
                {active && (
                    <OfficePanel
                        key={activePanel}
                        open={Boolean(active)}
                        onClose={closePanel}
                        title={active.title}
                        icon={active.icon}
                        width={activePanel === "chat" ? "max-w-xl" : "max-w-3xl"}
                    >
                        {active.content}
                    </OfficePanel>
                )}
            </AnimatePresence>

            {/* TAMPILAN HP: AKSI UTAMA PALING ATAS + SUSUNAN KARTU */}
            <div className="px-mobile-wrap">
                <button
                    type="button"
                    className="px-mobile-hero-card"
                    onClick={triggerPrimaryAction}
                >
                    <span className="px-mobile-pill">Aksi Utama Sekarang</span>
                    <span className="px-heading text-xl">{primaryAction.label}</span>
                    <span className="text-xs leading-relaxed">{primaryAction.desc}</span>
                </button>

                <div className="px-mobile-grid">
                    {mobileCards
                        .filter((c) => c.key !== primaryAction.key)
                        .map((card) => (
                            <button
                                key={card.key}
                                type="button"
                                className="px-mobile-card"
                                onClick={card.onClick}
                            >
                                <span className="px-mobile-icon">{card.icon}</span>
                                <span className="px-heading text-base">{card.title}</span>
                                <span className="text-xs text-[#5C4956]">{card.sub}</span>
                            </button>
                        ))}
                </div>
            </div>
        </div>
    );
}
