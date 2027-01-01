import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Stepper, { FLOW_STEPS } from "../components/Stepper";
import Button from "../components/Button";
import Badge from "../components/Badge";
import SplitHeading from "../components/SplitHeading";
import MascotIntroModal from "../components/MascotIntroModal";
import OfficeRoom from "../components/OfficeRoom";
import StreakCard from "../components/StreakCard";

const POST_LOGIN_INTRO_STEPS = [
    {
        mood: "greeting",
        heading: "Selamat datang di Ruang Kantormu",
        text: "Aku Sky, asisten AI Naikelas. Di sini kamu memegang keputusan penuh — aku hanya mengamati, menyarankan, dan menyiapkan draf untukmu.",
    },
    {
        mood: "thinking",
        heading: "Cara memakai ruang kantor ini",
        text: "Klik komputer untuk materi, folder untuk berkas profil & survei, papan tulis untuk roadmap 5 level, dokumen untuk stempel SETUJU/REVISI, dan amplop untuk lowongan.",
    },
    {
        mood: "cheering",
        heading: "Langkah pertama: Survei AI",
        text: "Mulai dari Survei AI (Tahap 1) agar roadmap 5 level tersusun sesuai kemampuan dan jam belajarmu. Portofolio akan terbuka otomatis setelah 5 level dan uji kompetensi lulus.",
    },
];

export default function DashboardPage() {
    const { user, progress, markIntroSeen } = useApp();
    const navigate = useNavigate();
    const [showIntro, setShowIntro] = useState(() => !progress.seenIntros?.postLogin);

    const handleCloseIntro = () => {
        setShowIntro(false);
        markIntroSeen("postLogin");
    };

    const currentStage = Math.min(6, Math.max(1, progress.unlockedStage));
    const activeStepInfo = FLOW_STEPS.find((s) => s.id === currentStage) || FLOW_STEPS[0];

    const totalMaterials = (progress.roadmap?.levels?.length || 5) * 4;
    const completedMaterials = progress.completedMaterialIds.length;
    const materialRatio = totalMaterials ? Math.min(1, completedMaterials / totalMaterials) : 0;
    const materialPercent = Math.round(materialRatio * 100);

    return (
        <div className="space-y-6">
            {/* Intro Momen 2: Setelah Login — maskot di tengah, latar di-blur */}
            <MascotIntroModal
                open={showIntro}
                steps={POST_LOGIN_INTRO_STEPS}
                onClose={handleCloseIntro}
                finalLabel="Masuk ke Meja Kerja"
            />

            {/* Header Strip Ringkas (1 baris responsif — tanpa menyaingi Ruang Kantor) */}
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <SplitHeading
                            as="h1"
                            immediate
                            className="font-pixel text-2xl sm:text-3xl m-0 leading-tight"
                        >
                            {`Halo, ${user?.name || "Peserta"}`}
                        </SplitHeading>
                        <Badge tone="blue" className="tabular-nums">
                            Tahap {currentStage} / 6
                        </Badge>
                        <StreakCard variant="pill" />
                    </div>
                    <p
                        className="text-xs sm:text-sm m-0 tabular-nums"
                        style={{ color: "var(--graphite-secondary)" }}
                    >
                        {progress.roadmap
                            ? `Target: ${progress.roadmap.careerGoal} — ${completedMaterials} materi sudah selesai, tersisa ${Math.max(0, totalMaterials - completedMaterials)} materi lagi (${materialPercent}%)`
                            : "Klik objek di ruang kantor di bawah, atau mulai Survei AI untuk menyusun roadmap 5 level."}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div
                        className="hidden sm:flex items-center gap-2 w-28"
                        aria-label={`Progres materi ${materialPercent}%`}
                    >
                        <div className="y2k-progress-track">
                            <div
                                className="y2k-progress-fill"
                                style={{ transform: `scaleX(${materialRatio})` }}
                            />
                        </div>
                    </div>

                    <Button
                        variant="primary"
                        size="md"
                        onClick={() => navigate(activeStepInfo.path)}
                        className="min-h-[44px]"
                    >
                        {`Lanjutkan: ${activeStepInfo.short}`}
                    </Button>

                    <button
                        type="button"
                        onClick={() => setShowIntro(true)}
                        className="text-xs font-semibold underline cursor-pointer bg-transparent border-0 px-2 py-1 min-h-[44px]"
                        style={{ color: "var(--cobalt-ink)" }}
                    >
                        Panduan Sky
                    </button>
                </div>
            </section>

            {/* TITIK FOKUS UTAMA: Ruang Kantor Interaktif */}
            <OfficeRoom />

            {/* Peta Perjalanan 1–7 kompak di bawah Ruang Kantor */}
            <section className="space-y-2.5 pt-1" aria-labelledby="stepper-heading">
                <div className="flex items-baseline justify-between flex-wrap gap-2">
                    <h2 id="stepper-heading" className="font-pixel text-xl m-0">
                        Peta Perjalanan (Tahap 1–6)
                    </h2>
                    <span className="text-xs" style={{ color: "var(--pencil-tertiary)" }}>
                        Klik tahap yang sudah terbuka untuk berpindah cepat
                    </span>
                </div>
                <Stepper currentStage={currentStage} unlockedStage={progress.unlockedStage} />
            </section>

            {/* Streak Belajar Pengguna (sinkron live dengan /api/streak) */}
            <StreakCard variant="full" />
        </div>
    );
}
