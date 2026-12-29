import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import PixelWindow from "../components/PixelWindow";
import Stepper from "../components/Stepper";
import SplitHeading from "../components/SplitHeading";
import JobBoard from "../features/jobs/JobBoard";
import { EmptyState } from "../components/StateFeedback";
import { BriefcaseIcon } from "../components/OfficeIcons";

export default function JobsPage() {
    const { progress } = useApp();
    const navigate = useNavigate();

    // Terbuka segera setelah lulus Uji Kompetensi (Portofolio TIDAK menjadi syarat!)
    const isUnlocked = Boolean(progress.validationResult?.passed) || progress.unlockedStage >= 7;

    return (
        <div className="space-y-6">
            <Stepper currentStage={7} unlockedStage={progress.unlockedStage} />

            <PixelWindow
                title="tahap_7_vendor_lowongan_kerja.app"
                tone="pink"
                icon={<BriefcaseIcon className="w-4 h-4" />}
                statusLeft="Portofolio bersifat opsional — daftar mitra lowongan (data contoh)"
                statusRight="Tahap 7 / 7"
            >
                <div className="mb-5 space-y-1">
                    <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
                        Tahap 7: Vendor Penyedia Lowongan Kerja
                    </SplitHeading>
                    <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                        Temukan vendor penyedia kerja dan lowongan yang sesuai dengan kompetensi
                        yang telah kamu kuasai.
                    </p>
                </div>

                {!isUnlocked ? (
                    <EmptyState
                        title="Akses lowongan masih terkunci"
                        description="Selesaikan seluruh 5 level materi dan lulus Uji Kompetensi di Tahap 5 (skor minimal 70%) untuk membuka daftar lowongan. Portofolio tidak wajib untuk mengakses halaman ini."
                        actionLabel="Ke Tahap 5: Uji Kompetensi"
                        onAction={() => navigate("/validation-2")}
                    />
                ) : (
                    <JobBoard />
                )}
            </PixelWindow>
        </div>
    );
}
