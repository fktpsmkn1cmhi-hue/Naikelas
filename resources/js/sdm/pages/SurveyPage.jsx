import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import PixelWindow from "../components/PixelWindow";
import Stepper from "../components/Stepper";
import SplitHeading from "../components/SplitHeading";
import MascotIntroModal from "../components/MascotIntroModal";
import SurveyChat from "../features/survey/SurveyChat";
import { ComputerIcon } from "../components/OfficeIcons";

const SURVEY_INTRO_STEPS = [
    {
        mood: "greeting",
        heading: "Cara mengisi Survei Kemampuan AI",
        text: "Jawablah 6 pertanyaan berikut dengan jujur sesuai kondisimu sekarang. Tidak ada jawaban benar atau salah di sini, karena survei ini bukan ujian.",
    },
    {
        mood: "thinking",
        heading: "Cepat dan langsung jadi peta belajar",
        text: "Pengisian hanya butuh sekitar 2 menit. Jawabanmu tentang latar belakang, jurusan, skill awal, dan jam belajar akan langsung dipakai untuk menyusun roadmap yang pas dengan ritmemu.",
    },
    {
        mood: "cheering",
        heading: "Siap mulai obrolan survei?",
        text: "Kamu cukup memilih tombol jawaban, mencentang skill yang sudah dimiliki, atau mengetik singkat. Ayo kita mulai dari pertanyaan pertama.",
    },
];

export default function SurveyPage() {
    const { progress, markIntroSeen } = useApp();
    const [showIntro, setShowIntro] = useState(() => !progress.seenIntros?.survey);

    const handleCloseIntro = () => {
        setShowIntro(false);
        markIntroSeen("survey");
    };

    return (
        <div className="space-y-6">
            {/* Intro Momen 3: Saat mengisi survei */}
            <MascotIntroModal
                open={showIntro}
                title="koko_panduan_survei.exe"
                steps={SURVEY_INTRO_STEPS}
                onClose={handleCloseIntro}
                finalLabel="Mulai Isi Survei"
            />

            <Stepper currentStage={1} unlockedStage={progress.unlockedStage} />

            <PixelWindow
                title="tahap_1_survei_karakter_ai.chat — Sky"
                tone="blue"
                icon={<ComputerIcon className="w-4 h-4" />}
                rightSlot={
                    <button
                        type="button"
                        onClick={() => setShowIntro(true)}
                        className="text-xs font-semibold underline cursor-pointer bg-transparent border-0 px-1"
                        style={{ color: "var(--cobalt-on-solid)" }}
                    >
                        Lihat penjelasan lagi
                    </button>
                }
                statusLeft="Survei 6 pertanyaan singkat"
                statusRight="Tahap 1 / 6"
            >
                <div className="mb-5 space-y-1">
                    <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
                        Tahap 1: Survei Kemampuan & Minat
                    </SplitHeading>
                    <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                        Jawab santai satu per satu bersama Sky untuk menyusun peta belajar yang
                        paling pas untukmu.
                    </p>
                </div>

                <SurveyChat />
            </PixelWindow>
        </div>
    );
}
