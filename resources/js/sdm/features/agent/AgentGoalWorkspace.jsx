import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { agentService } from "../../services/agentService";
import PixelWindow from "../../components/PixelWindow";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Mascot from "../../components/Mascot";
import { ComputerIcon, CheckBadgeIcon, LockIcon } from "../../components/OfficeIcons";

const SAMPLE_GOALS = [
    "Web developer dalam 3 bulan",
    "Staff admin & Excel 2 bulan",
    "Desainer konten media sosial remote",
];

const IS_DEV = Boolean(import.meta.env.DEV);

function StepStatusIcon({ status }) {
    if (status === "completed") {
        return (
            <span
                className="w-6 h-6 rounded-[5px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--stamp-mint-bg)", color: "var(--stamp-mint-ink)" }}
                aria-label="Selesai"
            >
                <CheckBadgeIcon className="w-4 h-4" />
            </span>
        );
    }
    if (status === "running") {
        return (
            <span
                className="w-6 h-6 rounded-[5px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--cobalt-tint)", color: "var(--cobalt-primary)" }}
                aria-label="Sedang berjalan"
            >
                <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            </span>
        );
    }
    if (status === "failed") {
        return (
            <span
                className="w-6 h-6 rounded-[5px] flex items-center justify-center font-bold text-xs shrink-0"
                style={{
                    backgroundColor: "var(--stamp-blush-bg)",
                    color: "var(--stamp-blush-ink)",
                }}
                aria-label="Gagal"
            >
                !
            </span>
        );
    }
    return (
        <span
            className="w-6 h-6 rounded-[5px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--manila-folder)", color: "var(--pencil-tertiary)" }}
            aria-label="Menunggu"
        >
            <LockIcon className="w-3.5 h-3.5" />
        </span>
    );
}

/**
 * Tampilan Agen Sky di Dashboard (UX diperbaiki):
 * 1. Kotak Tujuan bersih + contoh tujuan berupa chip kecil.
 * 2. Setelah klik "Buat Rencana Sky", langsung tampil 1 pop-up dengan 4 langkah ringkas (1 baris/langkah) + "Lihat detail".
 * 3. Setelah 4 langkah selesai, isi pop-up yang sama berganti menjadi Persetujuan ("Simpan roadmap ini?") dengan footer tombol sticky.
 * 4. Bisa ditunda lewat "Nanti dulu" atau Esc -> muncul banner kecil "1 rencana menunggu persetujuanmu" dengan tombol "Lihat".
 */
export default function AgentGoalWorkspace() {
    const { user, progress, saveSurveyAndRoadmap, recordCollaboration } = useApp();
    const navigate = useNavigate();

    const [goalText, setGoalText] = useState("");
    const [simulateFailure, setSimulateFailure] = useState(false);
    const [run, setRun] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [isPlanning, setIsPlanning] = useState(false);
    const [error, setError] = useState("");
    const [statusMessage, setStatusMessage] = useState("");
    const [retryingStepId, setRetryingStepId] = useState(null);
    const [expandedStepIds, setExpandedStepIds] = useState({});

    // Mode ubah / tolak di dalam pop-up persetujuan
    const [decisionMode, setDecisionMode] = useState(null); // null | 'modify' | 'reject'
    const [decisionNote, setDecisionNote] = useState("");
    const [showApprovalDetails, setShowApprovalDetails] = useState(false);

    const dialogRef = useRef(null);

    // Tutup/tunda pop-up dengan tombol Escape (tidak dianggap menyetujui atau menolak)
    useEffect(() => {
        if (!modalOpen) return undefined;
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                setModalOpen(false);
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [modalOpen]);

    const runRemainingSteps = async (initialRun, failStepId = null) => {
        let workingSteps = [...initialRun.steps];

        for (let i = 0; i < workingSteps.length; i += 1) {
            if (workingSteps[i].status === "completed") continue;

            workingSteps = workingSteps.map((s, idx) =>
                idx === i ? { ...s, status: "running", summary: "Sedang memproses..." } : s,
            );
            setRun((prev) => (prev ? { ...prev, steps: workingSteps } : prev));

            const shouldFailNow = failStepId === workingSteps[i].id;
            const doneStep = await agentService.executeStep(workingSteps[i], {
                shouldFail: shouldFailNow,
            });

            workingSteps = workingSteps.map((s, idx) => (idx === i ? doneStep : s));
            setRun((prev) => (prev ? { ...prev, steps: workingSteps } : prev));

            if (doneStep.status === "failed") {
                return;
            }
        }
    };

    const handleStartAgent = async (e) => {
        e.preventDefault();
        setError("");
        setStatusMessage("");
        setDecisionMode(null);
        setDecisionNote("");
        setExpandedStepIds({});
        setShowApprovalDetails(false);
        setIsPlanning(true);

        try {
            const createdRun = await agentService.createPlan({
                goalText,
                user,
                currentProgress: progress,
            });
            setRun(createdRun);
            setModalOpen(true);
            setIsPlanning(false);
            await runRemainingSteps(createdRun, IS_DEV && simulateFailure ? "step-jobs" : null);
        } catch (err) {
            setError(err.message || "Gagal menyiapkan rencana Sky.");
            setIsPlanning(false);
        }
    };

    const handleRetryStep = async (stepId) => {
        if (!run) return;
        setRetryingStepId(stepId);
        const updatedSteps = run.steps.map((s) =>
            s.id === stepId ? { ...s, status: "waiting", summary: "" } : s,
        );
        const nextRun = { ...run, steps: updatedSteps };
        setRun(nextRun);
        await runRemainingSteps(nextRun, null);
        setRetryingStepId(null);
    };

    const toggleStepDetail = (stepId) => {
        setExpandedStepIds((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
    };

    const allStepsCompleted =
        Boolean(run) && run.steps.length > 0 && run.steps.every((s) => s.status === "completed");

    const handleApproveRoadmap = (customNote = "") => {
        if (!run?.approvalRequest) return;
        const { proposedRoadmap, draftAnswers } = run.approvalRequest;
        const finalRoadmap = customNote
            ? {
                  ...proposedRoadmap,
                  revisionNote: `${proposedRoadmap.revisionNote} — ${customNote}`,
              }
            : proposedRoadmap;

        saveSurveyAndRoadmap(
            {
                id: `srv-agent-${Date.now()}`,
                submittedAt: new Date().toISOString(),
                answers: draftAnswers,
            },
            finalRoadmap,
        );

        recordCollaboration({
            topic: "Rencana Agen Sky (Simpan Roadmap)",
            kokoSuggestion: `Simpan roadmap 5 level untuk ${run.approvalRequest.targetRole}`,
            decision: customNote ? "Ubah" : "Terima",
            reason: customNote || "Disetujui oleh pengguna melalui kartu persetujuan.",
        });

        setStatusMessage(`Roadmap untuk "${run.approvalRequest.targetRole}" berhasil disimpan.`);
        setModalOpen(false);
        setRun(null);
        setGoalText("");
        setDecisionMode(null);
        setDecisionNote("");
    };

    const handleRejectRoadmap = (reason = "") => {
        if (run?.approvalRequest) {
            recordCollaboration({
                topic: "Rencana Agen Sky (Simpan Roadmap)",
                kokoSuggestion: `Simpan roadmap 5 level untuk ${run.approvalRequest.targetRole}`,
                decision: "Tolak",
                reason: reason || "Pengguna menolak rencana roadmap.",
            });
        }
        setStatusMessage("Rencana Sky ditolak. Roadmap aktifmu tidak berubah.");
        setModalOpen(false);
        setRun(null);
        setDecisionMode(null);
        setDecisionNote("");
    };

    const req = run?.approvalRequest;

    return (
        <>
            {/* Banner kecil saat pop-up ditunda ("Nanti dulu" / Esc) */}
            {run && !modalOpen && (
                <div
                    className="p-3.5 rounded-[10px] flex flex-wrap items-center justify-between gap-3"
                    style={{
                        backgroundColor: "var(--lemon-pop)",
                        color: "var(--stamp-butter-ink)",
                        boxShadow: "0 0 0 2px var(--stapler-ink), 3px 3px 0 0 var(--stapler-ink)",
                    }}
                >
                    <div className="flex items-center gap-2.5 text-sm font-semibold">
                        <Mascot mood="thinking" size={34} />
                        <span>
                            {allStepsCompleted
                                ? `1 rencana menunggu persetujuanmu (${req?.targetRole})`
                                : `1 rencana Sky masih berjalan (${run.targetRole})`}
                        </span>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                        Lihat
                    </Button>
                </div>
            )}

            {/* Kotak Tujuan di Dashboard */}
            <PixelWindow
                title="tujuan_karier_koko.app"
                tone="lavender"
                icon={<ComputerIcon className="w-4 h-4" />}
                rightSlot={IS_DEV ? <Badge tone="neutral">Dev Mock</Badge> : null}
                statusLeft="Sky menyiapkan langkah & draf — tidak ada perubahan tanpa persetujuanmu"
                bodyClassName="p-5 sm:p-6 space-y-4"
            >
                <div className="space-y-1">
                    <h2 className="font-pixel text-2xl m-0">Tulis Tujuan Kariermu</h2>
                    <p
                        className="text-xs sm:text-sm m-0"
                        style={{ color: "var(--graphite-secondary)" }}
                    >
                        Ceritakan target kerjamu. Sky akan memeriksa profil, mencocokkan lowongan,
                        dan menyiapkan draf roadmap 5 level untuk kamu tinjau.
                    </p>
                </div>

                <form onSubmit={handleStartAgent} className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                        <label htmlFor="agent-goal-input" className="sr-only">
                            Tujuan karier
                        </label>
                        <input
                            id="agent-goal-input"
                            type="text"
                            value={goalText}
                            onChange={(e) => setGoalText(e.target.value)}
                            placeholder='Contoh: "Aku mau siap kerja web developer dalam 3 bulan"'
                            className="y2k-input flex-1"
                        />
                        <Button type="submit" variant="primary" loading={isPlanning}>
                            Buat Rencana Sky
                        </Button>
                    </div>

                    {/* Contoh tujuan sebagai chip kecil */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs mr-1" style={{ color: "var(--pencil-tertiary)" }}>
                            Coba:
                        </span>
                        {SAMPLE_GOALS.map((sample) => (
                            <button
                                key={sample}
                                type="button"
                                onClick={() =>
                                    setGoalText(`Aku mau siap kerja ${sample.toLowerCase()}`)
                                }
                                className="text-xs font-medium px-2.5 py-1 rounded-full cursor-pointer transition-colors border-0"
                                style={{
                                    backgroundColor: "var(--manila-folder)",
                                    color: "var(--stapler-ink)",
                                    boxShadow: "0 0 0 1px var(--hairline-default)",
                                }}
                            >
                                {sample}
                            </button>
                        ))}
                    </div>

                    {/* Hanya tampil di mode development */}
                    {IS_DEV && (
                        <label
                            className="inline-flex items-center gap-2 text-xs cursor-pointer pt-1"
                            style={{ color: "var(--pencil-tertiary)" }}
                        >
                            <input
                                type="checkbox"
                                checked={simulateFailure}
                                onChange={(e) => setSimulateFailure(e.target.checked)}
                            />
                            <span>[Dev] Simulasi 1 langkah gagal (uji Coba Lagi)</span>
                        </label>
                    )}
                </form>

                {error && (
                    <div
                        role="alert"
                        className="p-3 rounded-[8px] text-xs sm:text-sm"
                        style={{
                            backgroundColor: "var(--stamp-blush-bg)",
                            color: "var(--stamp-blush-ink)",
                            boxShadow: "0 0 0 1px var(--stamp-blush-border)",
                        }}
                    >
                        {error}
                    </div>
                )}

                {statusMessage && (
                    <div
                        className="p-3.5 rounded-[8px] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold"
                        style={{
                            backgroundColor: "var(--stamp-mint-bg)",
                            color: "var(--stamp-mint-ink)",
                            boxShadow: "0 0 0 1px var(--stamp-mint-border)",
                        }}
                    >
                        <span>{statusMessage}</span>
                        <Button variant="mint" size="sm" onClick={() => navigate("/roadmap")}>
                            Lihat Roadmap
                        </Button>
                    </div>
                )}
            </PixelWindow>

            {/* POP-UP TUNGGAL: Langkah Sky -> otomatis berganti menjadi Kartu Persetujuan */}
            {modalOpen && run && (
                <div
                    className="intro-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
                    data-lenis-prevent
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setModalOpen(false);
                    }}
                >
                    <div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="agent-modal-title"
                        className="intro-dialog-enter w-full max-w-xl"
                    >
                        <div className="y2k-window flex flex-col max-h-[86vh]">
                            {/* Title bar jendela OS */}
                            <header
                                className={`y2k-titlebar ${allStepsCompleted ? "y2k-titlebar-butter" : "y2k-titlebar-blue"} shrink-0`}
                            >
                                <div className="flex items-center gap-2 min-w-0">
                                    <ComputerIcon className="w-4 h-4 shrink-0" />
                                    <span className="truncate">
                                        {allStepsCompleted
                                            ? "persetujuan_roadmap.app"
                                            : "rencana_koko.run"}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    aria-label="Tunda dan tutup sementara"
                                    className="y2k-win-btn cursor-pointer"
                                >
                                    ×
                                </button>
                            </header>

                            {/* ISI POP-UP YANG BISA DI-SCROLL */}
                            <div
                                className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
                                data-lenis-prevent
                            >
                                {!allStepsCompleted ? (
                                    /* FASE 1: DAFTAR RINGKAS 4 LANGKAH KOKO */
                                    <>
                                        <div className="flex items-center gap-3.5">
                                            <Mascot mood="thinking" size={60} />
                                            <div className="space-y-0.5 min-w-0">
                                                <h3
                                                    id="agent-modal-title"
                                                    className="font-pixel text-2xl m-0"
                                                >
                                                    Sky sedang menyiapkan rencanamu
                                                </h3>
                                                <p
                                                    className="text-xs sm:text-sm m-0 truncate"
                                                    style={{ color: "var(--graphite-secondary)" }}
                                                >
                                                    Target: <strong>{run.targetRole}</strong>
                                                </p>
                                            </div>
                                        </div>

                                        <ul className="space-y-2 list-none p-0 m-0">
                                            {run.steps.map((step) => {
                                                const isExpanded = Boolean(
                                                    expandedStepIds[step.id],
                                                );
                                                return (
                                                    <li
                                                        key={step.id}
                                                        className="y2k-subpanel p-3 space-y-2"
                                                        style={
                                                            step.status === "failed"
                                                                ? {
                                                                      backgroundColor:
                                                                          "var(--stamp-blush-bg)",
                                                                      boxShadow:
                                                                          "0 0 0 1px var(--stamp-blush-border)",
                                                                  }
                                                                : undefined
                                                        }
                                                    >
                                                        <div className="flex items-center justify-between gap-2.5">
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <StepStatusIcon
                                                                    status={step.status}
                                                                />
                                                                <span
                                                                    className="text-sm font-semibold truncate"
                                                                    style={{
                                                                        color: "var(--stapler-ink)",
                                                                    }}
                                                                >
                                                                    {step.title}
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center gap-2 shrink-0">
                                                                {step.status === "failed" && (
                                                                    <Button
                                                                        variant="primary"
                                                                        size="sm"
                                                                        loading={
                                                                            retryingStepId ===
                                                                            step.id
                                                                        }
                                                                        onClick={() =>
                                                                            handleRetryStep(step.id)
                                                                        }
                                                                    >
                                                                        Coba Lagi
                                                                    </Button>
                                                                )}
                                                                {step.summary && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            toggleStepDetail(
                                                                                step.id,
                                                                            )
                                                                        }
                                                                        className="text-xs font-semibold underline bg-transparent border-0 cursor-pointer"
                                                                        style={{
                                                                            color: "var(--cobalt-primary)",
                                                                        }}
                                                                    >
                                                                        {isExpanded
                                                                            ? "Tutup"
                                                                            : "Lihat detail"}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {isExpanded && step.summary && (
                                                            <p
                                                                className="text-xs sm:text-sm m-0 pl-8"
                                                                style={{
                                                                    color: "var(--graphite-secondary)",
                                                                }}
                                                            >
                                                                {step.summary}
                                                            </p>
                                                        )}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </>
                                ) : (
                                    /* FASE 2: KARTU PERSETUJUAN DI POP-UP YANG SAMA */
                                    req && (
                                        <>
                                            <div className="flex items-center gap-3.5">
                                                <Mascot mood="happy" size={62} />
                                                <div className="space-y-0.5">
                                                    <h3
                                                        id="agent-modal-title"
                                                        className="font-pixel text-3xl m-0"
                                                    >
                                                        {req.title}
                                                    </h3>
                                                    <p
                                                        className="text-xs sm:text-sm m-0"
                                                        style={{
                                                            color: "var(--graphite-secondary)",
                                                        }}
                                                    >
                                                        4 langkah selesai. Tinjau ringkasan di bawah
                                                        sebelum menyimpan.
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Ringkasan utama: Target, Kecocokan, Skill kurang, 5 Level, Estimasi Waktu */}
                                            <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
                                                <div className="y2k-subpanel p-3 col-span-2">
                                                    <div
                                                        className="text-xs"
                                                        style={{ color: "var(--pencil-tertiary)" }}
                                                    >
                                                        Target posisi
                                                    </div>
                                                    <div className="font-pixel text-xl">
                                                        {req.targetRole}
                                                    </div>
                                                </div>

                                                <div className="y2k-subpanel p-3">
                                                    <div
                                                        className="text-xs"
                                                        style={{ color: "var(--pencil-tertiary)" }}
                                                    >
                                                        Kecocokan saat ini
                                                    </div>
                                                    <div
                                                        className="font-pixel text-2xl tabular-nums"
                                                        style={{ color: "var(--stamp-mint-ink)" }}
                                                    >
                                                        {req.matchPercent}%
                                                    </div>
                                                </div>

                                                <div className="y2k-subpanel p-3">
                                                    <div
                                                        className="text-xs"
                                                        style={{ color: "var(--pencil-tertiary)" }}
                                                    >
                                                        Struktur & waktu
                                                    </div>
                                                    <div className="font-pixel text-xl tabular-nums">
                                                        {req.levelsCount} Level · ±{req.totalWeeks}{" "}
                                                        minggu
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Skill yang kurang */}
                                            <div className="y2k-subpanel p-3.5 space-y-2">
                                                <div
                                                    className="text-xs font-semibold"
                                                    style={{ color: "var(--stapler-ink)" }}
                                                >
                                                    Skill yang masih perlu dipelajari (
                                                    {req.missingSkills.length})
                                                </div>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {req.missingSkills.map((sk) => (
                                                        <Badge key={sk} tone="blush">
                                                            {sk}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Daftar ringkas 5 level */}
                                            <div className="space-y-1.5">
                                                <div
                                                    className="text-xs font-semibold"
                                                    style={{ color: "var(--stapler-ink)" }}
                                                >
                                                    Ringkasan 5 level roadmap
                                                </div>
                                                <ol className="space-y-1.5 list-none p-0 m-0 text-xs sm:text-sm">
                                                    {req.proposedRoadmap.levels.map((lvl) => (
                                                        <li
                                                            key={lvl.id}
                                                            className="y2k-subpanel px-3 py-2 flex items-center justify-between gap-2"
                                                        >
                                                            <span className="truncate">
                                                                <strong>L{lvl.level}.</strong>{" "}
                                                                {lvl.title}
                                                            </span>
                                                            <span
                                                                className="text-xs tabular-nums shrink-0"
                                                                style={{
                                                                    color: "var(--pencil-tertiary)",
                                                                }}
                                                            >
                                                                {lvl.duration}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ol>
                                            </div>

                                            {/* Toggle Lihat detail (alasan, data dipakai, dampak) */}
                                            <div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowApprovalDetails((prev) => !prev)
                                                    }
                                                    className="text-xs font-semibold underline bg-transparent border-0 cursor-pointer p-0"
                                                    style={{ color: "var(--cobalt-primary)" }}
                                                >
                                                    {showApprovalDetails
                                                        ? "Sembunyikan detail alasan & data"
                                                        : "Lihat detail alasan, data dipakai & dampak"}
                                                </button>

                                                {showApprovalDetails && (
                                                    <div className="y2k-panel p-3.5 mt-2 space-y-2 text-xs sm:text-sm">
                                                        <div>
                                                            <strong>Alasan Sky:</strong>{" "}
                                                            {req.reason}
                                                        </div>
                                                        <div>
                                                            <strong>Dampak:</strong> {req.impact}
                                                        </div>
                                                        <div>
                                                            <strong>Data yang dipakai:</strong>
                                                            <ul className="list-disc pl-5 m-0 mt-1 space-y-0.5">
                                                                {req.dataUsed.map((d) => (
                                                                    <li key={d}>{d}</li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Form singkat jika klik Ubah atau Tolak */}
                                            {decisionMode === "modify" && (
                                                <div className="y2k-panel p-3.5 space-y-2">
                                                    <label
                                                        htmlFor="agent-modify-note"
                                                        className="block text-xs font-semibold"
                                                    >
                                                        Catatan perubahan sebelum menyimpan:
                                                    </label>
                                                    <input
                                                        id="agent-modify-note"
                                                        type="text"
                                                        value={decisionNote}
                                                        onChange={(e) =>
                                                            setDecisionNote(e.target.value)
                                                        }
                                                        placeholder="Contoh: Fokuskan lebih banyak latihan praktik di Level 1"
                                                        className="y2k-input"
                                                        autoFocus
                                                    />
                                                </div>
                                            )}

                                            {decisionMode === "reject" && (
                                                <div className="y2k-panel p-3.5 space-y-2">
                                                    <label
                                                        htmlFor="agent-reject-note"
                                                        className="block text-xs font-semibold"
                                                    >
                                                        Alasan menolak (opsional):
                                                    </label>
                                                    <input
                                                        id="agent-reject-note"
                                                        type="text"
                                                        value={decisionNote}
                                                        onChange={(e) =>
                                                            setDecisionNote(e.target.value)
                                                        }
                                                        placeholder="Contoh: Belum ingin mengganti roadmap saat ini"
                                                        className="y2k-input"
                                                        autoFocus
                                                    />
                                                </div>
                                            )}
                                        </>
                                    )
                                )}
                            </div>

                            {/* FOOTER STICKY — tombol selalu terlihat di bawah */}
                            <footer
                                className="shrink-0 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2"
                                style={{
                                    backgroundColor: "var(--window-statusbar)",
                                    borderTop: "1px solid var(--hairline-default)",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="min-h-[40px] px-2 text-xs sm:text-sm font-semibold underline bg-transparent border-0 cursor-pointer"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    Nanti dulu (Esc)
                                </button>

                                {allStepsCompleted && req && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        {decisionMode === null && (
                                            <>
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    onClick={() => setDecisionMode("reject")}
                                                >
                                                    Tolak
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setDecisionMode("modify")}
                                                >
                                                    Ubah
                                                </Button>
                                                <Button
                                                    variant="primary"
                                                    size="md"
                                                    onClick={() => handleApproveRoadmap()}
                                                >
                                                    Setujui
                                                </Button>
                                            </>
                                        )}

                                        {decisionMode === "modify" && (
                                            <>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setDecisionMode(null)}
                                                >
                                                    Batal
                                                </Button>
                                                <Button
                                                    variant="primary"
                                                    size="md"
                                                    disabled={!decisionNote.trim()}
                                                    onClick={() =>
                                                        handleApproveRoadmap(decisionNote.trim())
                                                    }
                                                >
                                                    Simpan dengan Perubahan
                                                </Button>
                                            </>
                                        )}

                                        {decisionMode === "reject" && (
                                            <>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setDecisionMode(null)}
                                                >
                                                    Batal
                                                </Button>
                                                <Button
                                                    variant="danger"
                                                    size="md"
                                                    onClick={() =>
                                                        handleRejectRoadmap(decisionNote.trim())
                                                    }
                                                >
                                                    Konfirmasi Tolak
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </footer>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
