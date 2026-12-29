import React from "react";
import Mascot from "./Mascot";
import Badge from "./Badge";

const DESK_STAGES = [
    {
        mood: "greeting",
        label: "Meja baru disiapkan — selesaikan Level 1 untuk menyalakan monitor.",
    },
    { mood: "thinking", label: "Level 1 selesai: Monitor kerja sudah menyala di mejamu." },
    { mood: "thinking", label: "Level 2 selesai: Buku catatan dan map latihan mulai tersusun." },
    { mood: "happy", label: "Level 3 selesai: Mug kopi dan sticky note proyek menghiasi meja." },
    { mood: "happy", label: "Level 4 selesai: Tanaman meja dan lampu kerja menambah semangat." },
    {
        mood: "cheering",
        label: "Semua 5 level tuntas: Piala siap kerja dan map portofolio lengkap!",
    },
];

/**
 * Visualisasi meja kerja pixel yang bertambah lengkap tiap level selesai (0-5)
 * disertai perubahan ekspresi Sky dan kenaikan persentase kecocokan lowongan.
 */
export default function PixelDeskProgress({ completedLevels = 0, matchPercent = 35 }) {
    const clamped = Math.max(0, Math.min(5, completedLevels));
    const stage = DESK_STAGES[clamped];

    return (
        <div className="y2k-panel p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
                <Mascot mood={stage.mood} size={74} />
                <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span
                            className="font-pixel text-lg"
                            style={{ color: "var(--stapler-ink)" }}
                        >
                            Meja Kerja Belajarmu ({clamped}/5 Level)
                        </span>
                        <Badge tone="mint" className="tabular-nums">
                            Kecocokan lowongan: {matchPercent}%
                        </Badge>
                    </div>
                    <p
                        className="text-xs sm:text-sm m-0"
                        style={{ color: "var(--graphite-secondary)" }}
                    >
                        {stage.label}
                    </p>
                </div>
            </div>

            {/* Ilustrasi Meja Kerja Pixel yang makin lengkap tiap level */}
            <div
                className="shrink-0 rounded-[8px] p-2"
                style={{
                    backgroundColor: "var(--ivory-paper)",
                    boxShadow: "0 0 0 2px var(--stapler-ink)",
                }}
                role="img"
                aria-label={`Meja kerja pixel dengan ${clamped} dari 5 perlengkapan selesai`}
            >
                <svg viewBox="0 0 220 74" width="210" height="70" fill="none">
                    {/* Permukaan Meja Kayu Ivory */}
                    <rect
                        x="6"
                        y="54"
                        width="208"
                        height="10"
                        rx="2"
                        fill="#E8DCC0"
                        stroke="#241D18"
                        strokeWidth="2"
                    />
                    <rect x="18" y="64" width="10" height="8" fill="#5A4D43" />
                    <rect x="192" y="64" width="10" height="8" fill="#5A4D43" />

                    {/* Level 1: Monitor Komputer Y2K */}
                    <g opacity={clamped >= 1 ? 1 : 0.2}>
                        <rect
                            x="76"
                            y="14"
                            width="60"
                            height="34"
                            rx="3"
                            fill="#DCE8FF"
                            stroke="#241D18"
                            strokeWidth="2"
                        />
                        <rect
                            x="82"
                            y="20"
                            width="48"
                            height="22"
                            rx="1"
                            fill={clamped >= 1 ? "#1F56D9" : "#CFC3AE"}
                        />
                        <rect x="87" y="25" width="20" height="3" fill="#FFFFFF" />
                        <rect x="87" y="31" width="32" height="3" fill="#FFE14D" />
                        <rect x="98" y="48" width="16" height="6" fill="#5A4D43" />
                    </g>

                    {/* Level 2: Tumpukan Buku & Map Manila */}
                    <g opacity={clamped >= 2 ? 1 : 0.2}>
                        <rect
                            x="18"
                            y="40"
                            width="38"
                            height="14"
                            rx="1"
                            fill="#14B87A"
                            stroke="#241D18"
                            strokeWidth="2"
                        />
                        <rect
                            x="22"
                            y="31"
                            width="32"
                            height="9"
                            rx="1"
                            fill="#F26B1D"
                            stroke="#241D18"
                            strokeWidth="2"
                        />
                    </g>

                    {/* Level 3: Mug Kopi + Sticky Note */}
                    <g opacity={clamped >= 3 ? 1 : 0.2}>
                        <rect
                            x="148"
                            y="38"
                            width="14"
                            height="16"
                            rx="2"
                            fill="#FFFFFF"
                            stroke="#241D18"
                            strokeWidth="2"
                        />
                        <path d="M162 42H166V49H162" stroke="#241D18" strokeWidth="2" />
                        <rect
                            x="60"
                            y="24"
                            width="12"
                            height="12"
                            fill="#FFE14D"
                            stroke="#241D18"
                            strokeWidth="1.5"
                        />
                    </g>

                    {/* Level 4: Tanaman Meja Kecil */}
                    <g opacity={clamped >= 4 ? 1 : 0.2}>
                        <rect
                            x="176"
                            y="39"
                            width="18"
                            height="15"
                            rx="2"
                            fill="#F26B1D"
                            stroke="#241D18"
                            strokeWidth="2"
                        />
                        <rect
                            x="182"
                            y="25"
                            width="6"
                            height="14"
                            rx="2"
                            fill="#14B87A"
                            stroke="#241D18"
                            strokeWidth="1.5"
                        />
                        <rect
                            x="176"
                            y="29"
                            width="7"
                            height="8"
                            rx="2"
                            fill="#14B87A"
                            stroke="#241D18"
                            strokeWidth="1.5"
                        />
                        <rect
                            x="187"
                            y="29"
                            width="7"
                            height="8"
                            rx="2"
                            fill="#14B87A"
                            stroke="#241D18"
                            strokeWidth="1.5"
                        />
                    </g>

                    {/* Level 5: Piala & Map Portofolio Siap Kerja */}
                    <g opacity={clamped >= 5 ? 1 : 0.2}>
                        <rect
                            x="28"
                            y="13"
                            width="18"
                            height="14"
                            rx="2"
                            fill="#FFE14D"
                            stroke="#241D18"
                            strokeWidth="2"
                        />
                        <rect x="34" y="27" width="6" height="4" fill="#241D18" />
                    </g>
                </svg>
            </div>
        </div>
    );
}
