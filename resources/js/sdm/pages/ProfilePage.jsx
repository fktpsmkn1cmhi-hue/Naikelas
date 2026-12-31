import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import PixelWindow from "../components/PixelWindow";
import PixelCard from "../components/PixelCard";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Mascot from "../components/Mascot";
import SplitHeading from "../components/SplitHeading";
import StreakCard from "../components/StreakCard";
import { EmptyState } from "../components/StateFeedback";
import { FolderIcon, DocumentIcon, ComputerIcon, StickyNoteIcon } from "../components/OfficeIcons";

function formatDate(iso) {
    if (!iso) return "-";
    try {
        return new Date(iso).toLocaleString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return iso;
    }
}

const DECISION_TONE = {
    Terima: "mint",
    Ubah: "butter",
    Tolak: "blush",
};

export default function ProfilePage() {
    const { user, progress, resetProgress } = useApp();
    const navigate = useNavigate();

    const handleReset = () => {
        if (
            window.confirm(
                "Yakin ingin mereset seluruh progres survei, roadmap, dan jejak kolaborasi demo?",
            )
        ) {
            resetProgress();
            navigate("/dashboard");
        }
    };

    const collabLog = progress.collaborationLog || [];
    const archivedTracks = progress.archivedTracks || [];

    return (
        <div className="space-y-6">
            {/* Info Profil */}
            <PixelWindow
                title="profil_pengguna.card"
                tone="blue"
                icon={<ComputerIcon className="w-4 h-4" />}
                statusLeft="Akun peserta Naikelas"
                statusRight={`Tahap ${progress.unlockedStage} / 7`}
            >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Mascot mood="happy" size={72} />
                        <div>
                            <SplitHeading
                                as="h1"
                                immediate
                                className="font-pixel text-2xl sm:text-3xl m-0"
                            >
                                {user?.name || "Peserta Naikelas"}
                            </SplitHeading>
                            <p
                                className="text-sm m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {user?.email}
                            </p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <Badge tone="blue">{user?.status || "Peserta Siap Kerja"}</Badge>
                                <Badge tone="mint" className="tabular-nums">
                                    Tahap Terbuka: {progress.unlockedStage}/7
                                </Badge>
                                <Badge tone="butter" className="tabular-nums">
                                    Jejak Kolaborasi: {collabLog.length}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    <Button variant="danger" size="sm" onClick={handleReset}>
                        Reset Progres Demo
                    </Button>
                </div>
            </PixelWindow>

            {/* Streak Belajar */}
            <StreakCard variant="full" />

            {/* JEJAK KOLABORASI MANUSIA–AI */}
            <PixelWindow
                title="jejak_kolaborasi_manusia_ai.log"
                tone="butter"
                icon={<StickyNoteIcon className="w-4 h-4" />}
                statusLeft="Transparansi keputusan: Sky menyarankan, kamu memutuskan"
                statusRight={`${collabLog.length} catatan`}
            >
                {collabLog.length === 0 ? (
                    <EmptyState
                        title="Belum ada Jejak Kolaborasi"
                        description="Setiap kali kamu menyetujui, mengubah, atau menolak saran Sky (saat revisi roadmap, tawaran jadwal ringan, bantuan kuis, atau draf portofolio), catatan keputusannya akan muncul di sini."
                        actionLabel="Buka Dashboard"
                        onAction={() => navigate("/dashboard")}
                    />
                ) : (
                    <div className="space-y-3">
                        {collabLog.map((entry, idx) => (
                            <PixelCard
                                key={entry.id}
                                variant="paper"
                                staggerIndex={idx}
                                className="space-y-2"
                            >
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-pixel text-lg">{entry.topic}</span>
                                        <Badge tone={DECISION_TONE[entry.decision] || "neutral"}>
                                            Keputusan: {entry.decision}
                                        </Badge>
                                    </div>
                                    <span
                                        className="text-xs tabular-nums"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        {formatDate(entry.date)}
                                    </span>
                                </div>
                                <div className="text-xs sm:text-sm space-y-1">
                                    <div>
                                        <strong style={{ color: "var(--cobalt-primary)" }}>
                                            Saran Sky:{" "}
                                        </strong>
                                        <span style={{ color: "var(--stapler-ink)" }}>
                                            {entry.kokoSuggestion}
                                        </span>
                                    </div>
                                    <div>
                                        <strong style={{ color: "var(--graphite-secondary)" }}>
                                            Alasan / Catatanmu:{" "}
                                        </strong>
                                        <span style={{ color: "var(--graphite-secondary)" }}>
                                            {entry.reason}
                                        </span>
                                    </div>
                                </div>
                            </PixelCard>
                        ))}
                    </div>
                )}
            </PixelWindow>

            {/* Arsip Bidang Sebelumnya (jika pernah memilih "Belajar bidang lain") */}
            {archivedTracks.length > 0 && (
                <PixelWindow
                    title="arsip_bidang_sebelumnya.dir"
                    tone="lavender"
                    icon={<FolderIcon className="w-4 h-4" />}
                    statusLeft="Progres bidang lama tetap tersimpan aman"
                    statusRight={`${archivedTracks.length} arsip`}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {archivedTracks.map((arc, idx) => (
                            <PixelCard
                                key={arc.id}
                                variant="cream"
                                staggerIndex={idx}
                                className="space-y-1.5"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-pixel text-lg">{arc.trackName}</span>
                                    {arc.validationScore !== null && (
                                        <Badge tone="mint" className="tabular-nums">
                                            Skor Uji {arc.validationScore}%
                                        </Badge>
                                    )}
                                </div>
                                <p
                                    className="text-xs sm:text-sm m-0"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    Target: {arc.careerGoal} — Materi selesai: {arc.completedCount}{" "}
                                    item
                                </p>
                                <div
                                    className="text-xs tabular-nums"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Diarsipkan: {formatDate(arc.archivedAt)}
                                </div>
                            </PixelCard>
                        ))}
                    </div>
                </PixelWindow>
            )}

            {/* Riwayat Survei */}
            <PixelWindow
                title="riwayat_survei_ai.log"
                tone="lavender"
                icon={<DocumentIcon className="w-4 h-4" />}
            >
                {progress.surveyHistory.length === 0 ? (
                    <EmptyState
                        title="Belum ada riwayat survei"
                        description="Selesaikan survei bersama Sky di Tahap 1 agar hasil analisismu tercatat di sini."
                        actionLabel="Mulai Survei AI"
                        onAction={() => navigate("/survey")}
                    />
                ) : (
                    <div className="space-y-3">
                        {progress.surveyHistory.map((item, idx) => (
                            <PixelCard
                                key={item.id}
                                variant="cream"
                                staggerIndex={idx}
                                className="space-y-2.5"
                            >
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <span className="font-pixel text-lg tabular-nums">
                                        Survei #{progress.surveyHistory.length - idx}
                                    </span>
                                    <span
                                        className="text-xs tabular-nums"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        {formatDate(item.submittedAt)}
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                                    <div>
                                        <span style={{ color: "var(--pencil-tertiary)" }}>
                                            Latar Belakang:
                                        </span>{" "}
                                        <strong>{item.answers?.background || "-"}</strong>
                                    </div>
                                    <div>
                                        <span style={{ color: "var(--pencil-tertiary)" }}>
                                            Jurusan:
                                        </span>{" "}
                                        <strong>{item.answers?.major || "-"}</strong>
                                    </div>
                                    <div>
                                        <span style={{ color: "var(--pencil-tertiary)" }}>
                                            Minat:
                                        </span>{" "}
                                        <strong>{item.answers?.interest || "-"}</strong>
                                    </div>
                                    <div>
                                        <span style={{ color: "var(--pencil-tertiary)" }}>
                                            Target Karier:
                                        </span>{" "}
                                        <strong>{item.answers?.careerGoal || "-"}</strong>
                                    </div>
                                    <div>
                                        <span style={{ color: "var(--pencil-tertiary)" }}>
                                            Waktu Belajar:
                                        </span>{" "}
                                        <strong>{item.answers?.weeklyHours || "-"}</strong>
                                    </div>
                                    <div>
                                        <span style={{ color: "var(--pencil-tertiary)" }}>
                                            Skill Awal:
                                        </span>{" "}
                                        <strong>
                                            {Array.isArray(item.answers?.skills)
                                                ? item.answers.skills.join(", ")
                                                : item.answers?.skills || "-"}
                                        </strong>
                                    </div>
                                </div>
                            </PixelCard>
                        ))}
                    </div>
                )}
            </PixelWindow>

            {/* Riwayat Roadmap */}
            <PixelWindow
                title="riwayat_roadmap_dan_revisi.dir"
                tone="mint"
                icon={<FolderIcon className="w-4 h-4" />}
            >
                {progress.roadmapHistory.length === 0 ? (
                    <EmptyState
                        title="Belum ada riwayat roadmap"
                        description="Roadmap yang dihasilkan atau direvisi akan tersimpan otomatis di folder ini."
                        actionLabel="Ke Dashboard"
                        onAction={() => navigate("/dashboard")}
                    />
                ) : (
                    <div className="space-y-3">
                        {progress.roadmapHistory.map((rm, idx) => (
                            <PixelCard
                                key={rm.id}
                                variant="paper"
                                staggerIndex={idx}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-pixel text-lg tabular-nums">
                                            Versi v{rm.version} — {rm.trackName}
                                        </span>
                                        <Badge tone={rm.approved ? "mint" : "butter"}>
                                            {rm.approved ? "Disetujui" : "Draft / Revisi"}
                                        </Badge>
                                    </div>
                                    <p
                                        className="text-xs sm:text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Target: {rm.careerGoal}
                                        {rm.revisionNote
                                            ? ` — Catatan revisi: "${rm.revisionNote}"`
                                            : ""}
                                    </p>
                                </div>
                                <span
                                    className="text-xs tabular-nums shrink-0"
                                    style={{ color: "var(--eraser-muted)" }}
                                >
                                    {formatDate(rm.createdAt)}
                                </span>
                            </PixelCard>
                        ))}
                    </div>
                )}
            </PixelWindow>
        </div>
    );
}
