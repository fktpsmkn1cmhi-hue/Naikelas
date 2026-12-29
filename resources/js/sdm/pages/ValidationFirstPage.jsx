import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import PixelWindow from "../components/PixelWindow";
import Stepper from "../components/Stepper";
import SplitHeading from "../components/SplitHeading";
import RoadmapApproval from "../features/validation/RoadmapApproval";
import { EmptyState } from "../components/StateFeedback";
import { StaplerIcon } from "../components/OfficeIcons";

export default function ValidationFirstPage() {
    const { progress } = useApp();
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <Stepper currentStage={3} unlockedStage={progress.unlockedStage} />

            <PixelWindow
                title="tahap_3_validasi_roadmap.doc"
                tone="lavender"
                icon={<StaplerIcon className="w-4 h-4" />}
                statusLeft="Diskusikan dampak perubahan sebelum menyetujui"
                statusRight="Tahap 3 / 7"
            >
                <div className="mb-5 space-y-1">
                    <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
                        Tahap 3: Validasi Roadmap (Pertama)
                    </SplitHeading>
                    <p className="text-sm m-0" style={{ color: "var(--ink-secondary)" }}>
                        Pastikan jalur belajar sudah sesuai kebutuhan dan waktumu sebelum mulai
                        belajar.
                    </p>
                </div>

                {!progress.roadmap ? (
                    <EmptyState
                        title="Belum ada roadmap untuk divalidasi"
                        description="Selesaikan Survei AI di Tahap 1 terlebih dahulu agar roadmap bisa ditampilkan di sini."
                        actionLabel="Ke Tahap 1: Survei AI"
                        onAction={() => navigate("/survey")}
                    />
                ) : (
                    <RoadmapApproval />
                )}
            </PixelWindow>
        </div>
    );
}
