import React from "react";
import Mascot from "./Mascot";
import Button from "./Button";
import PixelCard from "./PixelCard";

export function LoadingState({
    message = "Sebentar ya, Sky sedang merapikan berkas di mejamu...",
}) {
    return (
        <PixelCard
            variant="cream"
            padding="lg"
            animate={false}
            className="flex flex-col items-center justify-center text-center gap-3.5"
            role="status"
            aria-live="polite"
        >
            <Mascot mood="thinking" size={72} />
            <p className="font-pixel text-xl m-0" style={{ color: "var(--stapler-ink)" }}>
                {message}
            </p>
            <div className="y2k-progress-track max-w-[180px]">
                <div className="y2k-loading-bar" />
            </div>
        </PixelCard>
    );
}

export function EmptyState({
    title = "Folder ini masih kosong, santai saja",
    description = "Kamu bisa menyelesaikan tahap sebelumnya dulu — Sky akan langsung menyiapkan isinya untukmu.",
    actionLabel,
    onAction,
}) {
    return (
        <PixelCard
            variant="cream"
            padding="lg"
            animate={false}
            className="flex flex-col items-center justify-center text-center gap-3"
        >
            <Mascot mood="greeting" size={72} />
            <h3 className="font-pixel text-2xl m-0">{title}</h3>
            <p
                className="text-sm sm:text-base max-w-md m-0"
                style={{ color: "var(--graphite-secondary)" }}
            >
                {description}
            </p>
            {actionLabel && onAction && (
                <Button variant="primary" onClick={onAction} className="mt-2">
                    {actionLabel}
                </Button>
            )}
        </PixelCard>
    );
}

export function ErrorState({
    message = "Tenang, bukan salahmu — koneksi ke meja Sky sempat terputus sebentar. Progresmu tetap aman, yuk coba lagi.",
    onRetry,
}) {
    return (
        <PixelCard
            variant="pink"
            padding="lg"
            animate={false}
            className="flex flex-col items-center justify-center text-center gap-3"
            role="alert"
        >
            <Mascot mood="thinking" size={68} />
            <h3 className="font-pixel text-2xl m-0" style={{ color: "var(--stamp-blush-ink)" }}>
                Sky sempat tersendat sebentar
            </h3>
            <p className="text-sm max-w-md m-0" style={{ color: "var(--stamp-blush-ink)" }}>
                {message}
            </p>
            {onRetry && (
                <Button variant="ghost" onClick={onRetry}>
                    Coba Muat Ulang
                </Button>
            )}
        </PixelCard>
    );
}

const CONFETTI_TOKENS = [
    "var(--cobalt-primary)",
    "var(--mint-pop)",
    "var(--lemon-pop)",
    "var(--hotpink-pop)",
    "var(--tangerine-pop)",
    "var(--cobalt-tint)",
];

export function PixelCelebration({ active = false }) {
    if (!active) return null;

    return (
        <div
            className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center overflow-hidden h-40"
            aria-hidden="true"
        >
            <div className="relative w-full max-w-lg h-full">
                {Array.from({ length: 16 }).map((_, idx) => (
                    <span
                        key={idx}
                        className="pixel-confetti-piece"
                        style={{
                            left: `${6 + ((idx * 17) % 88)}%`,
                            top: `${(idx % 3) * 8}px`,
                            backgroundColor: CONFETTI_TOKENS[idx % CONFETTI_TOKENS.length],
                            animationDelay: `${(idx % 6) * 80}ms`,
                        }}
                    />
                ))}
            </div>
        </div>
    );
}
