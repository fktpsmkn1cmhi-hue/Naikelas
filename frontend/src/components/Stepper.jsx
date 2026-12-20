import React from 'react';
import { useNavigate } from 'react-router-dom';

export const FLOW_STEPS = [
  { id: 1, short: 'Survei AI', title: 'Survei Karakter AI', path: '/survey' },
  { id: 2, short: 'Roadmap', title: 'Peta Belajar', path: '/roadmap' },
  { id: 3, short: 'Validasi 1', title: 'Persetujuan Roadmap', path: '/validation-1' },
  { id: 4, short: 'Materi', title: 'Materi & Arahan', path: '/materials' },
  { id: 5, short: 'Validasi 2', title: 'Uji Kompetensi', path: '/validation-2' },
  { id: 6, short: 'Lowongan', title: 'Vendor Lowongan', path: '/jobs' },
];

export default function Stepper({ currentStage = 1, unlockedStage = 1, clickable = true }) {
  const navigate = useNavigate();

  return (
    <nav aria-label="Tahapan SDM Roadmap" className="w-full">
      <ol className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 list-none p-0 m-0">
        {FLOW_STEPS.map((step) => {
          const isCompleted = step.id < unlockedStage;
          const isCurrent = step.id === currentStage;
          const isUnlocked = step.id <= unlockedStage;

          let surfaceStyle = {
            backgroundColor: 'var(--manila-recessed)',
            color: 'var(--eraser-muted)',
            boxShadow: '0 0 0 1px var(--hairline-subtle)',
          };
          let badgeBg = 'var(--ivory-paper)';
          let badgeInk = 'var(--pencil-tertiary)';

          if (isCurrent) {
            surfaceStyle = {
              backgroundColor: 'var(--folder-sky)',
              color: 'var(--folder-sky-ink)',
              boxShadow: '0 0 0 1.5px var(--folder-sky-solid)',
            };
            badgeBg = 'var(--paper-raised)';
            badgeInk = 'var(--folder-sky-ink)';
          } else if (isCompleted) {
            surfaceStyle = {
              backgroundColor: 'var(--stamp-mint-bg)',
              color: 'var(--stamp-mint-ink)',
              boxShadow: '0 0 0 1px var(--stamp-mint-border)',
            };
            badgeBg = 'var(--paper-raised)';
            badgeInk = 'var(--stamp-mint-ink)';
          } else if (isUnlocked) {
            surfaceStyle = {
              backgroundColor: 'var(--ivory-paper)',
              color: 'var(--stapler-ink)',
              boxShadow: 'var(--depth-card)',
            };
          }

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!clickable || !isUnlocked}
                onClick={() => clickable && isUnlocked && navigate(step.path)}
                style={surfaceStyle}
                className={`w-full min-h-[48px] text-left rounded-[8px] px-3 py-2 flex items-center gap-2.5 transition-[transform,opacity] duration-150 ${
                  clickable && isUnlocked
                    ? 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]'
                    : 'cursor-not-allowed opacity-70'
                }`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span
                  style={{
                    backgroundColor: badgeBg,
                    color: badgeInk,
                    boxShadow: '0 0 0 1px var(--hairline-default)',
                  }}
                  className="w-6 h-6 rounded-[5px] flex items-center justify-center font-pixel text-xs tabular-nums shrink-0"
                >
                  {isCompleted ? '✓' : step.id}
                </span>
                <div className="min-w-0">
                  <div className="text-xs opacity-80 leading-none tabular-nums">
                    Tahap {step.id}
                  </div>
                  <div className="font-semibold text-xs sm:text-sm truncate mt-1">{step.short}</div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
