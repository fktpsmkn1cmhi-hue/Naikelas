import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

function getKokoSpeech(progress, validatedCount) {
    if (!progress.roadmap) return "Yuk mulai Survei AI dulu!";
    if (!progress.roadmap.approved) return "Cek dokumen roadmap & beri cap ya.";
    if (validatedCount >= 5 && !progress.validationResult?.passed)
        return "Semua level tuntas. Siap Uji Kompetensi!";
    if (progress.validationResult?.passed) return "Lulus! Cek amplop lowongan vendor.";
    return `Progresmu ${validatedCount}/5 level. Lanjut pelan-pelan!`;
}

/**
 * Sky duduk di kursi biru di kanan (kanvas 800x450):
 * - Mata mengikuti kursor (tenang, tanpa pantulan berulang)
 * - Balon teks menyesuaikan tahap progres
 * - Klik membuka panel chat bantuan
 */
export function InteractiveKokoSection({ progress, validatedCount, onOpenChat }) {
    const reduce = useReducedMotion();
    const faceRef = useRef(null);
    const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

    useEffect(() => {
        if (reduce) return undefined;
        const onMove = (e) => {
            const rect = faceRef.current?.getBoundingClientRect();
            if (!rect) return;
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = e.clientX - cx;
            const dy = e.clientY - cy;
            const dist = Math.hypot(dx, dy) || 1;
            const max = 1.6;
            setEyeOffset({
                x: Math.round((dx / dist) * Math.min(max, dist / 70)),
                y: Math.round((dy / dist) * Math.min(max, dist / 70)),
            });
        };
        window.addEventListener("mousemove", onMove, { passive: true });
        return () => window.removeEventListener("mousemove", onMove);
    }, [reduce]);

    const speech = getKokoSpeech(progress, validatedCount);

    return (
        <>
            <div
                className="px-koko-bubble"
                style={{ left: 636, top: 24, width: 148, height: 78 }}
                aria-hidden="true"
            >
                <span>{speech}</span>
            </div>

            <button
                type="button"
                onClick={onOpenChat}
                style={{ left: 644, top: 114, width: 136, height: 184 }}
                aria-label={`Sky: ${speech} — klik untuk chat bantuan`}
                className="px-hotspot px-koko-btn"
            >
                <span className="px-tooltip">Chat Sky</span>
                <div className="w-full h-full" ref={faceRef}>
                    <svg
                        viewBox="0 0 68 92"
                        width="136"
                        height="184"
                        shapeRendering="crispEdges"
                        aria-hidden="true"
                    >
                        {/* Sandaran kursi biru (32-bit flat + 1px highlight) */}
                        <rect
                            x="10"
                            y="28"
                            width="48"
                            height="34"
                            fill="#2F6FE0"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        <rect x="12" y="30" width="44" height="2" fill="#6398F5" />

                        {/* Sky */}
                        <rect x="20" y="6" width="28" height="12" fill="#33202E" />
                        <rect x="26" y="4" width="12" height="3" fill="#33202E" />
                        <rect
                            x="21"
                            y="13"
                            width="26"
                            height="19"
                            fill="#FFE0C2"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        {/* Poni */}
                        <rect x="21" y="13" width="26" height="4" fill="#33202E" />
                        {/* Kacamata */}
                        <rect
                            x="23"
                            y="18"
                            width="9"
                            height="7"
                            fill="#DCE8FF"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        <rect
                            x="36"
                            y="18"
                            width="9"
                            height="7"
                            fill="#DCE8FF"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        <rect x="32" y="21" width="4" height="1" fill="#33202E" />
                        {/* Mata mengikuti kursor */}
                        <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
                            <rect x="26" y="20" width="3" height="3" fill="#33202E" />
                            <rect x="39" y="20" width="3" height="3" fill="#33202E" />
                            <rect x="26" y="20" width="1" height="1" fill="#FFFFFF" />
                            <rect x="39" y="20" width="1" height="1" fill="#FFFFFF" />
                        </g>
                        {/* Pipi & senyum */}
                        <rect x="23" y="26" width="3" height="2" fill="#EC6D97" />
                        <rect x="42" y="26" width="3" height="2" fill="#EC6D97" />
                        <rect x="30" y="28" width="8" height="1.5" fill="#33202E" />

                        {/* Kemeja & dasi */}
                        <rect
                            x="18"
                            y="33"
                            width="32"
                            height="20"
                            fill="#2F6FE0"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        <rect x="29" y="33" width="10" height="5" fill="#FDF5DF" />
                        <rect
                            x="32"
                            y="37"
                            width="4"
                            height="14"
                            fill="#35B97F"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        <rect
                            x="41"
                            y="40"
                            width="5"
                            height="4"
                            fill="#FFD347"
                            stroke="#33202E"
                            strokeWidth="1"
                        />

                        {/* Dudukan & kaki kursi */}
                        <rect
                            x="11"
                            y="53"
                            width="46"
                            height="10"
                            fill="#2355B2"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        <rect
                            x="31"
                            y="63"
                            width="6"
                            height="16"
                            fill="#5C4956"
                            stroke="#33202E"
                            strokeWidth="1"
                        />
                        <rect x="16" y="79" width="36" height="4" fill="#33202E" />
                        <rect x="16" y="83" width="5" height="5" fill="#33202E" />
                        <rect x="32" y="83" width="5" height="5" fill="#33202E" />
                        <rect x="47" y="83" width="5" height="5" fill="#33202E" />
                    </svg>
                </div>
            </button>
        </>
    );
}
