import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { roadmapService } from "../services/roadmapService";
import PixelWindow from "../components/PixelWindow";
import PixelCard from "../components/PixelCard";
import Stepper from "../components/Stepper";
import Button from "../components/Button";
import Badge from "../components/Badge";
import Mascot from "../components/Mascot";
import SplitHeading from "../components/SplitHeading";
import RoadmapTimeline from "../features/roadmap/RoadmapTimeline";
import { LoadingState, EmptyState, ErrorState } from "../components/StateFeedback";
import { FolderIcon, BriefcaseIcon } from "../components/OfficeIcons";

export default function RoadmapPage() {
    const { progress, unlockStage } = useApp();
    const navigate = useNavigate();

    const [roadmap, setRoadmap] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchRoadmap = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await roadmapService.getRoadmap(progress.roadmap);
            setRoadmap(data);
        } catch (err) {
            setError(err.message || "Gagal memuat roadmap.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoadmap();
    }, [progress.roadmap]);

    const handleGoToValidation1 = () => {
        unlockStage(2);
        navigate("/validation-1");
    };

    const jobMatch = roadmap?.targetJobMatch;

    return (
        <div className="space-y-6">
            <Stepper currentStage={1} unlockedStage={progress.unlockedStage} />

            <PixelWindow
                title="tahap_2_peta_roadmap_5_level.dir"
                tone="mint"
                icon={<FolderIcon className="w-4 h-4" />}
                rightSlot={
                    roadmap && (
                        <Badge tone="neutral" className="tabular-nums">
                            Versi v{roadmap.version}
                        </Badge>
                    )
                }
                statusLeft={
                    roadmap
                        ? `Jalur: ${roadmap.trackName} (${roadmap.levels?.length || 5} Level)`
                        : "Menunggu hasil survei"
                }
                statusRight="Tahap 1 / 6"
            >
                {loading ? (
                    <LoadingState message="Membuka folder roadmap 5 level..." />
                ) : error ? (
                    <ErrorState message={error} onRetry={fetchRoadmap} />
                ) : !roadmap ? (
                    <EmptyState
                        title="Roadmap belum dibuat"
                        description="Selesaikan Survei Karakter AI di Tahap 1 terlebih dahulu agar Sky dapat menyusun roadmap 5 level untukmu."
                        actionLabel="Mulai Tahap 1: Survei AI"
                        onAction={() => navigate("/survey")}
                    />
                ) : (
                    <div className="space-y-6">
                        {/* Ringkasan Roadmap */}
                        <PixelCard
                            variant="sticky"
                            animate={false}
                            className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
                        >
                            <Mascot mood="happy" size={68} />
                            <div className="space-y-1">
                                <SplitHeading
                                    as="h1"
                                    immediate
                                    className="font-pixel text-2xl sm:text-3xl m-0"
                                >
                                    {`Roadmap 5 Level: ${roadmap.trackName}`}
                                </SplitHeading>
                                <p className="text-xs sm:text-sm m-0">{roadmap.summary}</p>
                                <div className="text-xs pt-1 opacity-90">
                                    Target Posisi: <strong>{roadmap.careerGoal}</strong> — Estimasi
                                    Total: <strong>{roadmap.totalWeeks} minggu</strong> (
                                    {roadmap.weeklyHours})
                                </div>
                            </div>
                        </PixelCard>

                        {/* Kecocokan dengan Lowongan Target: Skill Dibutuhkan, Sudah Dimiliki, dan Masih Kurang */}
                        {jobMatch && (
                            <PixelCard variant="paper" animate={false} className="space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <BriefcaseIcon className="w-5 h-5" />
                                        <h2 className="font-pixel text-xl m-0">
                                            Kecocokan dengan Lowongan Target: {jobMatch.targetRole}
                                        </h2>
                                    </div>
                                    <Badge tone="mint" className="tabular-nums text-sm">
                                        Kecocokan saat ini: {jobMatch.matchPercent}%
                                    </Badge>
                                </div>

                                <div className="y2k-progress-track">
                                    <div
                                        className="y2k-progress-fill"
                                        style={{
                                            transform: `scaleX(${Math.min(1, jobMatch.matchPercent / 100)})`,
                                        }}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs sm:text-sm">
                                    <div className="y2k-subpanel p-3.5 space-y-2">
                                        <div
                                            className="font-semibold"
                                            style={{ color: "var(--stapler-ink)" }}
                                        >
                                            Skill yang dibutuhkan ({jobMatch.requiredSkills.length})
                                        </div>
                                        <ul
                                            className="list-disc pl-5 m-0 space-y-1"
                                            style={{ color: "var(--graphite-secondary)" }}
                                        >
                                            {jobMatch.requiredSkills.map((sk) => (
                                                <li key={sk}>{sk}</li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div
                                        className="y2k-subpanel p-3.5 space-y-2"
                                        style={{ backgroundColor: "var(--stamp-mint-bg)" }}
                                    >
                                        <div
                                            className="font-semibold"
                                            style={{ color: "var(--stamp-mint-ink)" }}
                                        >
                                            Sudah dimiliki ({jobMatch.ownedSkills.length})
                                        </div>
                                        {jobMatch.ownedSkills.length === 0 ? (
                                            <p
                                                className="m-0 text-xs"
                                                style={{ color: "var(--stamp-mint-ink)" }}
                                            >
                                                Belum ada yang cocok langsung — akan terisi otomatis
                                                saat kamu menuntaskan level.
                                            </p>
                                        ) : (
                                            <ul
                                                className="list-disc pl-5 m-0 space-y-1"
                                                style={{ color: "var(--stamp-mint-ink)" }}
                                            >
                                                {jobMatch.ownedSkills.map((sk) => (
                                                    <li key={sk}>{sk}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    <div
                                        className="y2k-subpanel p-3.5 space-y-2"
                                        style={{ backgroundColor: "var(--stamp-blush-bg)" }}
                                    >
                                        <div
                                            className="font-semibold"
                                            style={{ color: "var(--stamp-blush-ink)" }}
                                        >
                                            Masih perlu dipelajari ({jobMatch.missingSkills.length})
                                        </div>
                                        {jobMatch.missingSkills.length === 0 ? (
                                            <p
                                                className="m-0 text-xs"
                                                style={{ color: "var(--stamp-blush-ink)" }}
                                            >
                                                Semua skill utama sudah terpenuhi.
                                            </p>
                                        ) : (
                                            <ul
                                                className="list-disc pl-5 m-0 space-y-1"
                                                style={{ color: "var(--stamp-blush-ink)" }}
                                            >
                                                {jobMatch.missingSkills.map((sk) => (
                                                    <li key={sk}>{sk}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            </PixelCard>
                        )}

                        {/* Jalur 5 Level + Alasan Sky */}
                        <RoadmapTimeline roadmap={roadmap} />

                        <div
                            className="flex flex-wrap items-center justify-between gap-3 pt-4"
                            style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                        >
                            <Button variant="ghost" onClick={() => navigate("/survey")}>
                                Ulangi Survei AI
                            </Button>
                            <Button variant="primary" size="lg" onClick={handleGoToValidation1}>
                                Lanjut ke Tahap 2: Diskusi & Persetujuan
                            </Button>
                        </div>
                    </div>
                )}
            </PixelWindow>
        </div>
    );
}
