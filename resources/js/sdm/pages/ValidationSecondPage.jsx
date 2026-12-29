import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import PixelWindow from "../components/PixelWindow";
import Stepper from "../components/Stepper";
import SplitHeading from "../components/SplitHeading";
import CompetencyQuiz from "../features/validation/CompetencyQuiz";
import { EmptyState } from "../components/StateFeedback";
import { CheckBadgeIcon } from "../components/OfficeIcons";

export default function ValidationSecondPage() {
    const { progress } = useApp();
    const navigate = useNavigate();

    const totalItems = (progress.roadmap?.levels?.length || 5) * 4;
    const completedCount = progress.completedMaterialIds.length;
    const isUnlocked = completedCount >= totalItems && totalItems > 0;
    const remainingItems = Math.max(0, totalItems - completedCount);

    return (
        <div className="space-y-6">
            <Stepper currentStage={5} unlockedStage={progress.unlockedStage} />

            <PixelWindow
                title="tahap_5_uji_kompetensi.exam"
                tone="butter"
                icon={<CheckBadgeIcon className="w-4 h-4" />}
                statusLeft="Syarat: semua 5 level selesai • Lulus skor minimal 70%"
                statusRight="Tahap 5 / 7"
            >
                <div className="mb-5 space-y-1">
                    <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
                        Tahap 5: Uji Kompetensi
                    </SplitHeading>
                    <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                        Evaluasi akhir setelah menyelesaikan seluruh 5 level materi untuk mengukur
                        kesiapan kerjamu.
                    </p>
                </div>

                {!isUnlocked ? (
                    <EmptyState
                        title="Uji Kompetensi masih terkunci"
                        description={`Kamu perlu menyelesaikan SEMUA 5 level materi terlebih dahulu. Saat ini baru selesai ${completedCount} dari ${totalItems} item (masih kurang ${remainingItems} item).`}
                        actionLabel="Lanjutkan Materi Level 1–5"
                        onAction={() => navigate("/materials")}
                    />
                ) : (
                    <CompetencyQuiz />
                )}
            </PixelWindow>
        </div>
    );
}
