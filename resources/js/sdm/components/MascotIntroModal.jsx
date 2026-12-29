import React, { useState, useEffect, useRef } from "react";
import Button from "./Button";
import Mascot from "./Mascot";

/**
 * Intro karakter AI "Sky" bergaya RPG Dialogue Box retro:
 * - Latar belakang website hanya diblur (tanpa kotak modal di belakang karakter).
 * - Potret karakter Sky besar berdiri langsung di kanan atas kotak dialog.
 * - Tab nama miring (KOKO AI) di kiri atas + kotak dialog pixel gelap ber-double border.
 * - Aksesibel: role="dialog", aria-modal="true", focus trap, tutup dengan Esc / Lewati, hormati prefers-reduced-motion.
 */
export default function MascotIntroModal({
    open,
    steps = [],
    onClose,
    finalLabel = "Mulai Sekarang",
}) {
    const [stepIdx, setStepIdx] = useState(0);
    const [visibleChars, setVisibleChars] = useState(0);
    const dialogRef = useRef(null);
    const previousFocusRef = useRef(null);

    const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const currentStep = steps[stepIdx] || steps[0];
    const fullText = currentStep?.text || "";
    const isLastStep = stepIdx >= steps.length - 1;

    useEffect(() => {
        if (open) {
            setStepIdx(0);
            previousFocusRef.current = document.activeElement;
        } else if (
            previousFocusRef.current &&
            typeof previousFocusRef.current.focus === "function"
        ) {
            previousFocusRef.current.focus();
        }
    }, [open]);

    useEffect(() => {
        if (!open || !fullText) return undefined;
        if (reducedMotion) {
            setVisibleChars(fullText.length);
            return undefined;
        }

        setVisibleChars(0);
        let current = 0;
        const interval = setInterval(() => {
            current += 2;
            if (current >= fullText.length) {
                setVisibleChars(fullText.length);
                clearInterval(interval);
            } else {
                setVisibleChars(current);
            }
        }, 18);

        return () => clearInterval(interval);
    }, [open, stepIdx, fullText, reducedMotion]);

    useEffect(() => {
        if (!open) return undefined;

        const el = dialogRef.current;
        const focusables = el?.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables && focusables.length > 0) {
            focusables[focusables.length - 1].focus();
        }

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
                return;
            }

            if (e.key === "Tab" && focusables && focusables.length > 0) {
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey) {
                    if (document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    }
                } else if (document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, stepIdx, onClose]);

    if (!open || !currentStep) return null;

    const isTypingDone = visibleChars >= fullText.length;

    const handleNext = () => {
        if (!isTypingDone && !reducedMotion) {
            setVisibleChars(fullText.length);
            return;
        }
        if (isLastStep) {
            onClose();
        } else {
            setStepIdx((prev) => prev + 1);
        }
    };

    return (
        <div
            className="intro-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8"
            data-lenis-prevent
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="intro-dialog-heading"
                aria-describedby="intro-dialog-desc"
                className="rpg-dialog-enter flex w-full max-w-2xl flex-col items-center"
            >
                {/* Tab nama RPG di atas karakter, seperti jendela dialog RPG */}
                <div className="rpg-nameplate mb-1">
                    <span>KOKO AI</span>
                    <span className="text-xs opacity-75 tabular-nums font-sans font-semibold">
                        {stepIdx + 1}/{steps.length}
                    </span>
                </div>

                {/* Maskot berdiri di tengah layar, latar belakang halaman sudah di-blur */}
                <div className="-mb-5 relative z-10 pointer-events-none select-none">
                    <Mascot
                        mood={currentStep.mood || "greeting"}
                        size={188}
                        className="w-[150px] h-[150px] sm:w-[200px] sm:h-[200px] drop-shadow-[0_6px_0_rgba(20,18,16,0.45)]"
                    />
                </div>

                {/* Kotak dialog RPG gelap dengan double pixel border & 4 corner dots */}
                <div className="rpg-dialog-box relative z-20 w-full px-5 py-5 sm:px-7 sm:py-6 space-y-3">
                    <span className="rpg-corner-dot top-2.5 left-2.5" aria-hidden="true" />
                    <span className="rpg-corner-dot top-2.5 right-2.5" aria-hidden="true" />
                    <span className="rpg-corner-dot bottom-2.5 left-2.5" aria-hidden="true" />
                    <span className="rpg-corner-dot bottom-2.5 right-2.5" aria-hidden="true" />

                    <h2
                        id="intro-dialog-heading"
                        className="font-pixel text-2xl sm:text-[28px] m-0 leading-tight"
                        style={{ color: "var(--lemon-pop)" }}
                    >
                        {currentStep.heading}
                    </h2>

                    {/* Teks utuh untuk screen reader */}
                    <p id="intro-dialog-desc" className="sr-only" aria-live="polite">
                        {fullText}
                    </p>

                    {/* Teks dialog RPG bertahap */}
                    <div
                        aria-hidden="true"
                        className="text-sm sm:text-base leading-relaxed min-h-[72px] sm:min-h-[82px]"
                        style={{ color: "#FAF6E8" }}
                    >
                        {fullText.slice(0, visibleChars)}
                        {!isTypingDone && (
                            <span
                                className="inline-block w-2 h-4 ml-1 align-middle"
                                style={{ backgroundColor: "var(--lemon-pop)" }}
                            />
                        )}
                    </div>

                    {/* Kontrol Bawah: Lewati, Indikator, Lanjut */}
                    <div className="flex items-center justify-between gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="min-h-[42px] px-3 text-xs sm:text-sm font-semibold underline cursor-pointer bg-transparent border-0"
                            style={{ color: "#D1C4AE" }}
                        >
                            Lewati (Esc)
                        </button>

                        <div className="flex items-center gap-2">
                            <div
                                className="hidden sm:flex items-center gap-1.5 mr-2"
                                aria-hidden="true"
                            >
                                {steps.map((_, idx) => (
                                    <span
                                        key={idx}
                                        className="h-2 rounded-sm transition-[width,background-color] duration-150"
                                        style={{
                                            width: idx === stepIdx ? "20px" : "8px",
                                            backgroundColor:
                                                idx <= stepIdx
                                                    ? "var(--lemon-pop)"
                                                    : "rgba(255,255,255,0.28)",
                                        }}
                                    />
                                ))}
                            </div>

                            <Button variant="butter" size="md" onClick={handleNext}>
                                {!isTypingDone && !reducedMotion
                                    ? "Tampilkan Penuh"
                                    : isLastStep
                                      ? finalLabel
                                      : "Lanjut ▼"}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
