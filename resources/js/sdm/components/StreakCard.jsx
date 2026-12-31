import React from 'react';
import { useApp } from '../context/AppContext';
import PixelCard from './PixelCard';
import Badge from './Badge';
import Button from './Button';

function FlamePixelIcon({ active = false, className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{ imageRendering: 'pixelated' }}
    >
      <path
        d="M8 1h1v2h1v1h1v2h1v2h1v3h-1v2h-2v1H6v-1H4v-2H3V8h1V6h1V5h1v1h1V3h1V1Z"
        fill={active ? '#F26B1D' : '#8F7F72'}
      />
      <path
        d="M8 5h1v2h1v2h1v2h-1v2H6v-2H5V9h1V7h2V5Z"
        fill={active ? '#FFE14D' : '#D1C4AE'}
      />
      <rect x="7" y="10" width="2" height="3" fill={active ? '#FFF8DC' : '#EFE4C8'} />
    </svg>
  );
}

/**
 * Komponen tampilan Streak Belajar (data langsung dari GET /api/streak).
 * Varian:
 * - "pill"            : lencana ringkas di header Dashboard
 * - "sidebar"         : kartu ringkas di Sidebar desktop penuh
 * - "sidebar-compact" : ikon + angka di Sidebar ringkas (dengan tooltip)
 * - "full"            : kartu lengkap di Dashboard & Profil (rekor, total hari, status hari ini, motivasi)
 */
export default function StreakCard({ variant = 'full' }) {
  const { streak, streakLoading, streakError, refreshStreak } = useApp();

  const current = streak?.current_streak ?? 0;
  const longest = streak?.longest_streak ?? 0;
  const totalDays = streak?.total_activity_days ?? 0;
  const activeToday = Boolean(streak?.is_active_today);
  const lastDate = streak?.last_activity_date || null;
  const message = streak?.message || 'Mulai belajar hari ini!';

  if (variant === 'pill') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums border"
        style={{
          backgroundColor: activeToday ? 'var(--stamp-butter-bg)' : 'var(--manila-folder)',
          color: activeToday ? 'var(--stamp-butter-ink)' : 'var(--graphite-secondary)',
          borderColor: activeToday ? 'var(--stamp-butter-border)' : 'var(--hairline-default)',
        }}
        title={message}
      >
        <FlamePixelIcon active={current > 0 || activeToday} className="w-4 h-4 shrink-0" />
        <span>{streakLoading ? '...' : `${current} hari streak`}</span>
      </span>
    );
  }

  if (variant === 'sidebar-compact') {
    return (
      <div
        className="hero-nav-item group relative min-h-[44px] rounded-[6px] flex flex-col items-center justify-center px-1 py-1"
        style={{
          backgroundColor: activeToday ? 'var(--stamp-butter-bg)' : 'var(--ivory-paper)',
          color: activeToday ? 'var(--stamp-butter-ink)' : 'var(--stapler-ink)',
          boxShadow: '0 0 0 1px var(--hairline-default)',
        }}
        aria-label={`Streak belajar: ${current} hari`}
      >
        <FlamePixelIcon active={current > 0 || activeToday} className="w-4 h-4" />
        <span className="font-pixel text-xs font-bold leading-none tabular-nums mt-0.5">
          {streakLoading ? '·' : current}
        </span>
        <span role="tooltip" className="hero-tooltip">
          Streak: {current} hari ({activeToday ? 'Aktif hari ini' : 'Belum aktif hari ini'})
        </span>
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className="y2k-panel p-3 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: 'var(--stapler-ink)' }}
          >
            <FlamePixelIcon active={current > 0 || activeToday} className="w-4 h-4 shrink-0" />
            <span>Streak Belajar</span>
          </span>
          <Badge tone={activeToday ? 'butter' : 'neutral'} className="tabular-nums">
            {streakLoading ? '...' : `${current} hari`}
          </Badge>
        </div>
        <div className="flex items-center justify-between text-[11px] tabular-nums" style={{ color: 'var(--pencil-tertiary)' }}>
          <span>Rekor: {longest} hari</span>
          <span>{activeToday ? 'Aktif hari ini' : 'Yuk belajar'}</span>
        </div>
      </div>
    );
  }

  // Variant "full"
  if (streakError && !streak) {
    return (
      <PixelCard variant="paper" animate={false} className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 text-sm" style={{ color: 'var(--graphite-secondary)' }}>
          <FlamePixelIcon active={false} className="w-5 h-5" />
          <span>Data streak belum termuat ({streakError}).</span>
        </div>
        <Button variant="ghost" size="sm" onClick={refreshStreak} loading={streakLoading}>
          Muat Ulang
        </Button>
      </PixelCard>
    );
  }

  return (
    <PixelCard variant={activeToday ? 'cream' : 'paper'} animate={false} className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-[10px] flex items-center justify-center shrink-0 border-2"
            style={{
              backgroundColor: activeToday ? 'var(--stamp-butter-bg)' : 'var(--manila-folder)',
              borderColor: activeToday ? 'var(--stamp-butter-border)' : 'var(--hairline-strong)',
            }}
          >
            <FlamePixelIcon active={current > 0 || activeToday} className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-pixel text-xl sm:text-2xl m-0" style={{ color: 'var(--stapler-ink)' }}>
                Streak Belajar
              </h2>
              <Badge tone={activeToday ? 'mint' : 'butter'}>
                {activeToday ? 'Aktif Hari Ini' : 'Belum Aktif Hari Ini'}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm m-0 mt-0.5" style={{ color: 'var(--graphite-secondary)' }}>
              {streakLoading ? 'Memuat catatan streak...' : message}
            </p>
          </div>
        </div>

        <div className="flex items-baseline gap-1.5 sm:text-right">
          <span
            className="font-pixel text-3xl sm:text-4xl font-bold tabular-nums leading-none"
            style={{ color: current > 0 ? '#C74F09' : 'var(--stapler-ink)' }}
          >
            {streakLoading ? '–' : current}
          </span>
          <span className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            hari beruntun
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="y2k-subpanel p-3 text-center">
          <div className="text-[11px] font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            Rekor Terpanjang
          </div>
          <div className="font-pixel text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--stapler-ink)' }}>
            {longest} hari
          </div>
        </div>

        <div className="y2k-subpanel p-3 text-center">
          <div className="text-[11px] font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            Total Hari Belajar
          </div>
          <div className="font-pixel text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--stapler-ink)' }}>
            {totalDays} hari
          </div>
        </div>

        <div className="y2k-subpanel p-3 text-center">
          <div className="text-[11px] font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            Aktivitas Terakhir
          </div>
          <div className="font-pixel text-base sm:text-lg font-bold tabular-nums mt-1" style={{ color: 'var(--stapler-ink)' }}>
            {lastDate || 'Belum ada'}
          </div>
        </div>
      </div>
    </PixelCard>
  );
}
