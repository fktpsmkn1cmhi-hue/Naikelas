import React from 'react';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import { CheckBadgeIcon, LockIcon, FolderIcon } from '../../components/OfficeIcons';

const STATUS_STYLE = {
  completed: {
    label: 'Selesai',
    badgeTone: 'mint',
    cardVariant: 'mint',
    bg: 'var(--stamp-mint-bg)',
    ink: 'var(--stamp-mint-ink)',
  },
  in_progress: {
    label: 'Berjalan',
    badgeTone: 'blue',
    cardVariant: 'blue',
    bg: 'var(--folder-sky)',
    ink: 'var(--folder-sky-ink)',
  },
  locked: {
    label: 'Terkunci',
    badgeTone: 'neutral',
    cardVariant: 'paper',
    bg: 'var(--manila-folder)',
    ink: 'var(--pencil-tertiary)',
  },
};

export default function RoadmapTimeline({ roadmap }) {
  if (!roadmap?.levels?.length) return null;

  return (
    <div className="relative space-y-4">
      {roadmap.levels.map((lvl, idx) => {
        const st = STATUS_STYLE[lvl.status] || STATUS_STYLE.locked;
        const isLast = idx === roadmap.levels.length - 1;

        return (
          <div key={lvl.id} className="relative flex gap-3.5 sm:gap-5">
            <div className="flex flex-col items-center shrink-0">
              <div
                style={{
                  backgroundColor: st.bg,
                  color: st.ink,
                  boxShadow: '0 0 0 1px var(--hairline-default), 0 2px 4px rgba(68,56,46,0.06)',
                }}
                className="w-10 h-10 rounded-[9px] flex items-center justify-center font-pixel text-base tabular-nums"
              >
                L{lvl.level}
              </div>
              {!isLast && (
                <div
                  className="w-px flex-1 my-2"
                  style={{ borderLeft: '2px dashed var(--hairline-default)' }}
                />
              )}
            </div>

            <Card variant={st.cardVariant} interactive staggerIndex={idx} className="flex-1 space-y-2.5">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="space-y-1">
                  <div className="flex items-center gap-3 text-xs font-semibold tabular-nums" style={{ color: 'var(--pencil-tertiary)' }}>
                    <span>Level {lvl.level}</span>
                    <span>Estimasi {lvl.duration}</span>
                  </div>
                  <h3 className="font-pixel text-lg sm:text-xl m-0">{lvl.title}</h3>
                </div>

                <Badge tone={st.badgeTone}>
                  {lvl.status === 'completed' && <CheckBadgeIcon className="w-3.5 h-3.5" />}
                  {lvl.status === 'in_progress' && <FolderIcon className="w-3.5 h-3.5" />}
                  {lvl.status === 'locked' && <LockIcon className="w-3.5 h-3.5" />}
                  {st.label}
                </Badge>
              </div>

              <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
                {lvl.description}
              </p>

              <div className="pt-1">
                <div className="text-xs font-semibold mb-1.5" style={{ color: 'var(--stapler-ink)' }}>
                  Target skill
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {lvl.targetSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2.5 py-1 rounded-[6px]"
                      style={{
                        backgroundColor: 'var(--paper-raised)',
                        color: 'var(--graphite-secondary)',
                        boxShadow: '0 0 0 1px var(--hairline-subtle)',
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        );
      })}
    </div>
  );
}
