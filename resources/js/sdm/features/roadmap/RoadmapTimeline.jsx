import React from "react";
import PixelCard from "../../components/PixelCard";
import Badge from "../../components/Badge";
import { CheckBadgeIcon, LockIcon, FolderIcon, StickyNoteIcon } from "../../components/OfficeIcons";

const STATUS_STYLE = {
    completed: {
        label: "Selesai",
        badgeTone: "mint",
        cardVariant: "mint",
        bg: "var(--stamp-mint-bg)",
        ink: "var(--stamp-mint-ink)",
    },
    in_progress: {
        label: "Berjalan",
        badgeTone: "blue",
        cardVariant: "blue",
        bg: "var(--cobalt-primary)",
        ink: "var(--cobalt-on-solid)",
    },
    locked: {
        label: "Terkunci",
        badgeTone: "neutral",
        cardVariant: "paper",
        bg: "var(--manila-folder)",
        ink: "var(--pencil-tertiary)",
    },
};

export default function RoadmapTimeline({ roadmap }) {
    if (!roadmap?.levels?.length) return null;

    return (
        <div className="relative space-y-4">
            {roadmap.levels.map((lvl, idx) => {
                const st = STATUS_STYLE[lvl.status] || STATUS_STYLE.locked;
                const isLast = idx === roadmap.levels.length - 1;
                const rawSkills = lvl.targetSkills || lvl.target_skills || lvl.skills;
                const skills = Array.isArray(rawSkills) ? rawSkills : [];
                const duration =
                    lvl.duration || (lvl.weeks ? `${lvl.weeks} minggu` : "-");
                const reason = lvl.kokoReason || lvl.koko_reason;

                return (
                    <div key={lvl.id} className="relative flex gap-3.5 sm:gap-5">
                        <div className="flex flex-col items-center shrink-0">
                            <div
                                style={{
                                    backgroundColor: st.bg,
                                    color: st.ink,
                                    boxShadow: "0 0 0 2px var(--stapler-ink)",
                                }}
                                className="w-10 h-10 rounded-[6px] flex items-center justify-center font-pixel text-base tabular-nums"
                            >
                                L{lvl.level}
                            </div>
                            {!isLast && (
                                <div
                                    className="w-px flex-1 my-2"
                                    style={{ borderLeft: "2px dashed var(--hairline-strong)" }}
                                />
                            )}
                        </div>

                        <PixelCard
                            variant={st.cardVariant}
                            interactive
                            staggerIndex={idx}
                            className="flex-1 space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                                <div className="space-y-1">
                                    <div
                                        className="flex items-center gap-3 text-xs font-semibold tabular-nums"
                                        style={{ color: "var(--pencil-tertiary)" }}
                                    >
                                        <span>
                                            Level {lvl.level} dari {roadmap.levels.length}
                                        </span>
                                        <span>Estimasi {duration}</span>
                                    </div>
                                    <h3 className="font-pixel text-xl m-0">{lvl.title}</h3>
                                </div>

                                <Badge tone={st.badgeTone}>
                                    {lvl.status === "completed" && (
                                        <CheckBadgeIcon className="w-3.5 h-3.5" />
                                    )}
                                    {lvl.status === "in_progress" && (
                                        <FolderIcon className="w-3.5 h-3.5" />
                                    )}
                                    {lvl.status === "locked" && (
                                        <LockIcon className="w-3.5 h-3.5" />
                                    )}
                                    {st.label}
                                </Badge>
                            </div>

                            <p
                                className="text-xs sm:text-sm m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {lvl.description}
                            </p>

                            {/* Alasan Sky menyarankan level ini */}
                            {reason && (
                                <div
                                    className="p-3 rounded-[6px] text-xs sm:text-sm flex items-start gap-2"
                                    style={{
                                        backgroundColor: "var(--ivory-paper)",
                                        boxShadow: "0 0 0 1px var(--hairline-default)",
                                        color: "var(--stapler-ink)",
                                    }}
                                >
                                    <StickyNoteIcon className="w-4 h-4 shrink-0 mt-0.5" />
                                    <div>
                                        <strong style={{ color: "var(--cobalt-primary)" }}>
                                            Alasan Sky:{" "}
                                        </strong>
                                        <span>{reason}</span>
                                    </div>
                                </div>
                            )}

                            <div className="pt-1">
                                <div
                                    className="text-xs font-semibold mb-1.5"
                                    style={{ color: "var(--stapler-ink)" }}
                                >
                                    Target skill
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="text-xs font-medium px-2.5 py-1 rounded-[5px]"
                                            style={{
                                                backgroundColor: "var(--paper-raised)",
                                                color: "var(--graphite-secondary)",
                                                boxShadow: "0 0 0 1px var(--hairline-subtle)",
                                            }}
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </PixelCard>
                    </div>
                );
            })}
        </div>
    );
}