import React, { useState } from "react";
import { apiClient } from "./services/apiClient";
import PixelWindow from "./components/PixelWindow";
import PixelCard from "./components/PixelCard";
import Badge from "./components/Badge";
import Button from "./components/Button";
import Mascot from "./components/Mascot";
import { ComputerIcon, CheckBadgeIcon } from "./components/OfficeIcons";

const AGENT_ROLES = [
    {
        value: "survey",
        label: "Survei (survey)",
        placeholder:
            "Contoh: Simpan survei saya — lulusan SMK RPL, minat Web & Aplikasi Digital, skill HTML dasar, target Junior Web Developer, belajar 8 jam/minggu.",
    },
    {
        value: "analysis",
        label: "Analisis Skill (analysis)",
        placeholder:
            "Contoh: Cek hasil survei saya, cari lowongan web developer, lalu hitung skill apa saja yang masih kurang.",
    },
    {
        value: "roadmap",
        label: "Penyusun Roadmap (roadmap)",
        placeholder:
            "Contoh: Susun roadmap 5 level untuk target Junior Web Developer lalu minta persetujuan saya untuk menyimpannya.",
    },
    {
        value: "jobs",
        label: "Lowongan & Vendor (jobs)",
        placeholder:
            "Contoh: Carikan lowongan web developer di Jakarta, lalu siapkan lamaran ke job-1 untuk saya tinjau.",
    },
    {
        value: "portfolio",
        label: "Portofolio & Word (portfolio)",
        placeholder:
            "Contoh: Susun draf portofolio dari data asli saya, lalu buatkan file Word (.docx) setelah saya setujui.",
    },
];

const STATUS_BADGE = {
    running: { label: "Berjalan", tone: "blue" },
    waiting_approval: { label: "Menunggu Persetujuan", tone: "butter" },
    completed: { label: "Selesai", tone: "mint" },
    rejected: { label: "Ditolak Pengguna", tone: "blush" },
    failed: { label: "Gagal", tone: "blush" },
    pending: { label: "Menunggu", tone: "neutral" },
};

/**
 * Panel Agen AI Naikelas yang terhubung langsung ke Backend Laravel:
 * - POST /api/sdm/agent/run
 * - POST /api/sdm/agent/approvals/{approvalId}
 *
 * Aman: tidak ada GEMINI_API_KEY atau secret di sisi frontend.
 */
export default function AgentPanel() {
    const [agentRole, setAgentRole] = useState("roadmap");
    const [prompt, setPrompt] = useState("");
    const [loadingRun, setLoadingRun] = useState(false);
    const [loadingDecision, setLoadingDecision] = useState(false);
    const [error, setError] = useState("");
    const [decisionNote, setDecisionNote] = useState("");
    const [expandedStepIds, setExpandedStepIds] = useState({});

    const [runData, setRunData] = useState(null); // { run, steps, pending_approval }

    const activeRoleMeta = AGENT_ROLES.find((r) => r.value === agentRole) || AGENT_ROLES[0];

    const handleRunAgent = async (e) => {
        e.preventDefault();
        if (!prompt.trim()) {
            setError("Tuliskan instruksi atau tujuan untuk agen terlebih dahulu.");
            return;
        }

        setError("");
        setDecisionNote("");
        setExpandedStepIds({});
        setLoadingRun(true);

        try {
            const { data } = await apiClient.post("/sdm/agent/run", {
                agent_role: agentRole,
                prompt: prompt.trim(),
            });
            setRunData(data);
        } catch (err) {
            const message =
                err?.response?.data?.error ||
                err?.response?.data?.message ||
                err?.message ||
                "Gagal menghubungi server agen AI.";
            setError(message);
        } finally {
            setLoadingRun(false);
        }
    };

    const handleApprovalDecision = async (approved) => {
        const approvalId = runData?.pending_approval?.id;
        if (!approvalId) return;

        setError("");
        setLoadingDecision(true);

        try {
            const { data } = await apiClient.post(`/sdm/agent/approvals/${approvalId}`, {
                approved,
                note: decisionNote.trim() || undefined,
            });
            setRunData(data);
            setDecisionNote("");
        } catch (err) {
            const message =
                err?.response?.data?.error ||
                err?.response?.data?.message ||
                err?.message ||
                "Gagal mengirim keputusan persetujuan.";
            setError(message);
        } finally {
            setLoadingDecision(false);
        }
    };

    const toggleStepDetail = (stepId) => {
        setExpandedStepIds((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
    };

    const run = runData?.run || null;
    const steps = runData?.steps || [];
    const pendingApproval = runData?.pending_approval || null;
    const preview = pendingApproval?.payload_preview || null;
    const runBadge = STATUS_BADGE[run?.status] || STATUS_BADGE.pending;

    return (
        <PixelWindow
            title="agen_koko_api_laravel.agent"
            tone="blue"
            icon={<ComputerIcon className="w-4 h-4" />}
            rightSlot={
                run ? (
                    <Badge tone={runBadge.tone} className="tabular-nums">
                        {runBadge.label} ({run.turn_count}/{run.max_turns})
                    </Badge>
                ) : (
                    <Badge tone="neutral">Terhubung ke Server</Badge>
                )
            }
            statusLeft="Gemini dijalankan di server Laravel — aksi berdampak wajib disetujui"
            statusRight="Human-in-the-Loop"
            bodyClassName="p-5 sm:p-6 space-y-5"
        >
            {/* Form Pemilihan Peran Agen & Prompt */}
            <form onSubmit={handleRunAgent} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                        <label
                            htmlFor="sdm-agent-role"
                            className="block text-xs font-semibold mb-1.5"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            Peran Agen Sky
                        </label>
                        <select
                            id="sdm-agent-role"
                            value={agentRole}
                            onChange={(e) => setAgentRole(e.target.value)}
                            className="y2k-input"
                            disabled={loadingRun || loadingDecision}
                        >
                            {AGENT_ROLES.map((role) => (
                                <option key={role.value} value={role.value}>
                                    {role.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div
                        className="sm:col-span-2 flex items-center justify-between gap-2 text-xs"
                        style={{ color: "var(--pencil-tertiary)" }}
                    >
                        <span>
                            Pilih peran sesuai kebutuhan. Tool berdampak (simpan roadmap, buat
                            .docx, kirim vendor) akan berhenti meminta persetujuanmu.
                        </span>
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="sdm-agent-prompt"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: "var(--graphite-secondary)" }}
                    >
                        Instruksi untuk Agen
                    </label>
                    <textarea
                        id="sdm-agent-prompt"
                        rows={3}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={activeRoleMeta.placeholder}
                        className="y2k-input"
                        disabled={loadingRun || loadingDecision}
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            setPrompt(activeRoleMeta.placeholder.replace(/^Contoh:\s*/i, ""))
                        }
                        disabled={loadingRun || loadingDecision}
                        className="text-xs font-semibold underline bg-transparent border-0 cursor-pointer p-0"
                        style={{ color: "var(--cobalt-primary)" }}
                    >
                        Isi contoh prompt untuk peran ini
                    </button>

                    <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        loading={loadingRun}
                        disabled={loadingDecision}
                    >
                        Jalankan Agen
                    </Button>
                </div>
            </form>

            {/* Pesan Error */}
            {error && (
                <div
                    role="alert"
                    className="p-3.5 rounded-[8px] text-xs sm:text-sm"
                    style={{
                        backgroundColor: "var(--stamp-blush-bg)",
                        color: "var(--stamp-blush-ink)",
                        boxShadow: "0 0 0 1px var(--stamp-blush-border)",
                    }}
                >
                    {error}
                </div>
            )}

            {/* KARTU PERSETUJUAN (muncul saat status waiting_approval) */}
            {run?.status === "waiting_approval" && pendingApproval && (
                <PixelCard variant="sticky" animate={false} className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-start gap-4">
                        <Mascot mood="thinking" size={64} />
                        <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <Badge tone="blue">Persetujuan Diperlukan</Badge>
                                <Badge tone="neutral">Tool: {pendingApproval.tool_name}</Badge>
                            </div>
                            <h3 className="font-pixel text-2xl m-0">
                                {preview?.title || `Setujui aksi ${pendingApproval.tool_name}?`}
                            </h3>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                        <div className="y2k-subpanel p-3.5 space-y-1">
                            <div
                                className="font-semibold"
                                style={{ color: "var(--cobalt-primary)" }}
                            >
                                Apa yang akan dilakukan
                            </div>
                            <p className="m-0" style={{ color: "var(--stapler-ink)" }}>
                                {preview?.what_will_be_done ||
                                    "Menjalankan aksi berdampak pada database."}
                            </p>
                        </div>

                        <div className="y2k-subpanel p-3.5 space-y-1">
                            <div
                                className="font-semibold"
                                style={{ color: "var(--cobalt-primary)" }}
                            >
                                Alasan Sky
                            </div>
                            <p className="m-0" style={{ color: "var(--stapler-ink)" }}>
                                {preview?.reason ||
                                    "Berdasarkan hasil analisis langkah sebelumnya."}
                            </p>
                        </div>

                        {Array.isArray(preview?.data_used) && preview.data_used.length > 0 && (
                            <div className="y2k-subpanel p-3.5 space-y-1">
                                <div
                                    className="font-semibold"
                                    style={{ color: "var(--cobalt-primary)" }}
                                >
                                    Data yang dipakai
                                </div>
                                <ul
                                    className="list-disc pl-5 m-0 space-y-0.5"
                                    style={{ color: "var(--stapler-ink)" }}
                                >
                                    {preview.data_used.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="y2k-subpanel p-3.5 space-y-1">
                            <div
                                className="font-semibold"
                                style={{ color: "var(--stamp-blush-ink)" }}
                            >
                                Dampaknya
                            </div>
                            <p className="m-0" style={{ color: "var(--stapler-ink)" }}>
                                {preview?.impact || "Data akan disimpan secara permanen di server."}
                            </p>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="sdm-approval-note"
                            className="block text-xs font-semibold mb-1"
                        >
                            Catatan keputusan (opsional)
                        </label>
                        <input
                            id="sdm-approval-note"
                            type="text"
                            value={decisionNote}
                            onChange={(e) => setDecisionNote(e.target.value)}
                            placeholder="Contoh: Sudah sesuai dengan kebutuhan saya"
                            className="y2k-input"
                            disabled={loadingDecision}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                            variant="primary"
                            size="md"
                            loading={loadingDecision}
                            onClick={() => handleApprovalDecision(true)}
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <CheckBadgeIcon className="w-4 h-4" />
                                <span>Setujui</span>
                            </span>
                        </Button>
                        <Button
                            variant="danger"
                            size="md"
                            disabled={loadingDecision}
                            onClick={() => handleApprovalDecision(false)}
                        >
                            Tolak
                        </Button>
                    </div>
                </PixelCard>
            )}

            {/* HASIL AKHIR AGEN */}
            {run && run.status !== "waiting_approval" && run.final_output && (
                <PixelCard
                    variant={
                        run.status === "completed"
                            ? "mint"
                            : run.status === "rejected"
                              ? "cream"
                              : "pink"
                    }
                    animate={false}
                    className="space-y-2"
                >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-pixel text-xl m-0">Hasil Akhir Agen</h3>
                        <Badge tone={runBadge.tone}>{runBadge.label}</Badge>
                    </div>
                    <p
                        className="text-sm m-0 whitespace-pre-line"
                        style={{ color: "var(--stapler-ink)" }}
                    >
                        {run.final_output}
                    </p>
                </PixelCard>
            )}

            {/* RINGKASAN LANGKAH TOOL */}
            {steps.length > 0 && (
                <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="font-pixel text-xl m-0">
                            Ringkasan Langkah ({steps.length})
                        </h3>
                        <span
                            className="text-xs tabular-nums"
                            style={{ color: "var(--pencil-tertiary)" }}
                        >
                            Run #{run?.id}
                        </span>
                    </div>

                    <ol className="space-y-2 list-none p-0 m-0">
                        {steps.map((step) => {
                            const badge = STATUS_BADGE[step.status] || STATUS_BADGE.pending;
                            const isOpen = Boolean(expandedStepIds[step.id]);

                            return (
                                <li key={step.id} className="y2k-subpanel p-3 space-y-2">
                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className="font-pixel text-base tabular-nums">
                                                {step.step_order}. {step.tool_name}
                                            </span>
                                            <Badge tone={badge.tone}>{badge.label}</Badge>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => toggleStepDetail(step.id)}
                                            className="text-xs font-semibold underline bg-transparent border-0 cursor-pointer"
                                            style={{ color: "var(--cobalt-primary)" }}
                                        >
                                            {isOpen ? "Tutup detail" : "Lihat detail"}
                                        </button>
                                    </div>

                                    {isOpen && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                                            <div
                                                className="p-2.5 rounded-[6px] overflow-x-auto"
                                                style={{ backgroundColor: "var(--ivory-paper)" }}
                                            >
                                                <div
                                                    className="font-semibold mb-1"
                                                    style={{ color: "var(--pencil-tertiary)" }}
                                                >
                                                    Argumen Tool
                                                </div>
                                                <pre className="m-0 whitespace-pre-wrap break-words font-mono text-[11px]">
                                                    {JSON.stringify(step.tool_args ?? {}, null, 2)}
                                                </pre>
                                            </div>
                                            <div
                                                className="p-2.5 rounded-[6px] overflow-x-auto"
                                                style={{ backgroundColor: "var(--ivory-paper)" }}
                                            >
                                                <div
                                                    className="font-semibold mb-1"
                                                    style={{ color: "var(--pencil-tertiary)" }}
                                                >
                                                    Hasil Tool
                                                </div>
                                                <pre className="m-0 whitespace-pre-wrap break-words font-mono text-[11px]">
                                                    {JSON.stringify(
                                                        step.tool_result ?? {
                                                            status: "Menunggu persetujuan",
                                                        },
                                                        null,
                                                        2,
                                                    )}
                                                </pre>
                                            </div>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </div>
            )}
        </PixelWindow>
    );
}
