import React from "react";

const TONE_MAP = {
    neutral: "y2k-badge-neutral",
    blue: "y2k-badge-blue",
    mint: "y2k-badge-mint",
    butter: "y2k-badge-butter",
    lavender: "y2k-badge-lavender",
    blush: "y2k-badge-blush",
};

export default function Badge({ children, tone = "neutral", className = "" }) {
    return (
        <span className={`y2k-badge ${TONE_MAP[tone] || TONE_MAP.neutral} ${className}`}>
            {children}
        </span>
    );
}
