import React from "react";

const TONE_MAP = {
    blue: "y2k-titlebar-blue",
    mint: "y2k-titlebar-mint",
    lavender: "y2k-titlebar-lavender",
    pink: "y2k-titlebar-pink",
    butter: "y2k-titlebar-butter",
};

/**
 * Jendela ala OS Y2K lembut dengan title bar, tombol jendela, dan status bar opsional.
 */
export default function PixelWindow({
    title,
    icon,
    tone = "blue",
    rightSlot,
    statusLeft,
    statusRight,
    children,
    className = "",
    bodyClassName = "p-5 sm:p-6",
}) {
    const toneClass = TONE_MAP[tone] || TONE_MAP.blue;

    return (
        <section className={`y2k-window ${className}`}>
            <header className={`y2k-titlebar ${toneClass}`}>
                <div className="flex items-center gap-2 min-w-0">
                    {icon && <span className="shrink-0 flex items-center">{icon}</span>}
                    <span className="truncate tracking-wide">{title}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    {rightSlot && <div className="mr-1.5">{rightSlot}</div>}
                    <span className="y2k-win-btn" aria-hidden="true">
                        _
                    </span>
                    <span className="y2k-win-btn" aria-hidden="true">
                        □
                    </span>
                    <span className="y2k-win-btn" aria-hidden="true">
                        ×
                    </span>
                </div>
            </header>

            <div className={bodyClassName}>{children}</div>

            {(statusLeft || statusRight) && (
                <footer className="y2k-statusbar">
                    <span className="truncate">{statusLeft}</span>
                    <span className="shrink-0 tabular-nums">{statusRight}</span>
                </footer>
            )}
        </section>
    );
}
