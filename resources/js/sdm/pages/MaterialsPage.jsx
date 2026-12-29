import React from "react";
import { useApp } from "../context/AppContext";
import PixelWindow from "../components/PixelWindow";
import Stepper from "../components/Stepper";
import SplitHeading from "../components/SplitHeading";
import MaterialsWorkspace from "../features/materials/MaterialsWorkspace";
import { DocumentIcon } from "../components/OfficeIcons";

export default function MaterialsPage() {
    const { progress } = useApp();

    return (
        <div className="space-y-6">
            <Stepper currentStage={4} unlockedStage={progress.unlockedStage} />

            <PixelWindow
                title="tahap_4_materi_dan_arahan.workspace"
                tone="blue"
                icon={<DocumentIcon className="w-4 h-4" />}
                statusLeft="Selesaikan semua 5 level untuk membuka Uji Kompetensi"
                statusRight="Tahap 4 / 7"
            >
                <div className="mb-5 space-y-1">
                    <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
                        Tahap 4: Materi Belajar & Arahan AI
                    </SplitHeading>
                    <p className="text-sm m-0" style={{ color: "var(--ink-secondary)" }}>
                        Pelajari artikel, video praktik, latihan mandiri, dan kuis singkat sesuai
                        level roadmap-mu.
                    </p>
                </div>

                <MaterialsWorkspace />
            </PixelWindow>
        </div>
    );
}
