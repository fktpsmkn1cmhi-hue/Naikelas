import React from "react";

const TONE_MAP = {
    blue: { bg: "var(--folder-sky)", ink: "var(--folder-sky-ink)" },
    mint: { bg: "var(--stamp-mint-bg)", ink: "var(--stamp-mint-ink)" },
    lavender: { bg: "var(--stamp-lavender-bg)", ink: "var(--stamp-lavender-ink)" },
    butter: { bg: "var(--stamp-butter-bg)", ink: "var(--stamp-butter-ink)" },
    blush: { bg: "var(--stamp-blush-bg)", ink: "var(--stamp-blush-ink)" },
};

/**
 * Logo placeholder bergaya pixel halus untuk setiap vendor lowongan (data contoh).
 */
export default function VendorLogo({
    code = "VN",
    tone = "blue",
    size = 44,
    name = "Logo vendor",
}) {
    const colors = TONE_MAP[tone] || TONE_MAP.blue;

    return (
        <div
            role="img"
            aria-label={`Logo ${name}`}
            style={{
                width: size,
                height: size,
                backgroundColor: colors.bg,
                color: colors.ink,
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7), 0 0 0 1px var(--hairline-default)",
            }}
            className="rounded-[8px] flex items-center justify-center shrink-0 relative overflow-hidden select-none"
        >
            {/* Aksen sudut pixel halus */}
            <span
                aria-hidden="true"
                className="absolute top-1 left-1 w-1.5 h-1.5 rounded-[1px] opacity-40"
                style={{ backgroundColor: colors.ink }}
            />
            <span
                aria-hidden="true"
                className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-[1px] opacity-40"
                style={{ backgroundColor: colors.ink }}
            />
            <span className="font-pixel text-base font-bold tracking-wider leading-none">
                {code}
            </span>
        </div>
    );
}
