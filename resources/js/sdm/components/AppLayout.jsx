import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ComputerIcon,
  FolderIcon,
  DocumentIcon,
  BriefcaseIcon,
  StickyNoteIcon,
  LogoutIcon,
} from './OfficeIcons';
import Button from './Button';
import Badge from './Badge';
import LogoutConfirmModal from './LogoutConfirmModal';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: ComputerIcon },
  { to: '/roadmap', label: 'Roadmap', icon: FolderIcon },
  { to: '/materials', label: 'Materi', icon: DocumentIcon },
  { to: '/portfolio', label: 'Portofolio', icon: StickyNoteIcon },
  { to: '/jobs', label: 'Lowongan', icon: BriefcaseIcon },
];

export default function AppLayout({ children }) {
  const { user, progress, logout } = useApp();
  const navigate = useNavigate();
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setShowLogoutConfirm(false);
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <LogoutConfirmModal
        open={showLogoutConfirm}
        loading={loggingOut}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
      />

      {/* Desktop Sidebar Meja Kerja */}
      <aside
        aria-label="Navigasi meja kerja"
        data-compact={sidebarCompact ? 'true' : 'false'}
        className="hero-sidebar hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen shrink-0 z-30 justify-between py-4"
      >
        <div className="space-y-6">
          <div className={sidebarCompact ? 'flex flex-col items-center gap-2 px-2' : 'flex items-center justify-between gap-2 px-3'}>
            <Link
              to="/dashboard"
              aria-label="SDM Roadmap — Dashboard"
              className="hero-nav-item group relative flex items-center gap-2.5 min-h-[44px] rounded-[8px] px-1"
            >
              <span
                style={{
                  backgroundColor: 'var(--cobalt-primary)',
                  color: 'var(--cobalt-on-solid)',
                  boxShadow: 'var(--depth-bevel)',
                }}
                className="w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0"
              >
                <ComputerIcon className="w-5 h-5" />
              </span>
              <div className="hero-sidebar-label leading-tight min-w-0">
                <div className="font-pixel text-lg font-bold truncate" style={{ color: 'var(--stapler-ink)' }}>
                  SDM Roadmap
                </div>
                <div className="text-xs truncate" style={{ color: 'var(--pencil-tertiary)' }}>
                  Meja Karier
                </div>
              </div>
              {sidebarCompact && (
                <span role="tooltip" className="hero-tooltip">
                  SDM Roadmap
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setSidebarCompact((prev) => !prev)}
              aria-label={sidebarCompact ? 'Perlebar sidebar' : 'Ringkas sidebar'}
              title={sidebarCompact ? 'Perlebar sidebar' : 'Ringkas sidebar'}
              style={{
                backgroundColor: 'var(--ivory-paper)',
                color: 'var(--graphite-secondary)',
                boxShadow: '0 0 0 1px var(--hairline-default)',
              }}
              className="w-8 h-8 rounded-[6px] flex items-center justify-center text-xs font-bold cursor-pointer shrink-0 hover:bg-[var(--manila-folder)]"
            >
              {sidebarCompact ? '»' : '«'}
            </button>
          </div>

          <nav className={sidebarCompact ? 'space-y-2 px-2' : 'space-y-1.5 px-3'} aria-label="Menu utama desktop">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                aria-label={label}
                className={({ isActive }) =>
                  `group relative min-h-[44px] rounded-[6px] text-sm font-semibold flex items-center transition-[background-color,color,box-shadow] duration-150 ${
                    sidebarCompact ? 'justify-center px-0' : 'gap-2.5 px-3'
                  } ${
                    isActive
                      ? 'hero-nav-item-active'
                      : 'hero-nav-item'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="hero-sidebar-label truncate">{label}</span>
                {sidebarCompact && (
                  <span role="tooltip" className="hero-tooltip">
                    {label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {!sidebarCompact && (
            <div className="px-3">
              <div className="y2k-panel p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: 'var(--pencil-tertiary)' }}>Tahap aktif</span>
                  <Badge tone="blue" className="tabular-nums">
                    {progress.unlockedStage} / 7
                  </Badge>
                </div>
                <div className="y2k-progress-track">
                  <div
                    className="y2k-progress-fill"
                    style={{ transform: `scaleX(${Math.min(1, progress.unlockedStage / 7)})` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profil + Tombol Keluar Kontras Tinggi */}
        <div
          className={sidebarCompact ? 'px-2 pt-3 space-y-2' : 'px-3 pt-4 space-y-2.5'}
          style={{ borderTop: '1px solid var(--hairline-subtle)' }}
        >
          <Link
            to="/profile"
            aria-label="Profil dan jejak kolaborasi"
            className={`hero-nav-item group relative min-h-[44px] rounded-[8px] flex items-center transition-colors hover:bg-[var(--manila-folder)] ${
              sidebarCompact ? 'justify-center px-0' : 'gap-2.5 px-2.5 py-2'
            }`}
          >
            <span
              style={{
                backgroundColor: 'var(--lemon-pop)',
                color: 'var(--stamp-butter-ink)',
                boxShadow: '0 0 0 1px var(--stamp-butter-border)',
              }}
              className="w-8 h-8 rounded-[6px] flex items-center justify-center font-pixel text-sm font-bold shrink-0"
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
            <div className="hero-sidebar-label min-w-0 leading-tight">
              <div className="text-sm font-semibold truncate" style={{ color: 'var(--stapler-ink)' }}>
                {user?.name || 'Profil'}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--pencil-tertiary)' }}>
                Profil & Jejak AI
              </div>
            </div>
            {sidebarCompact && (
              <span role="tooltip" className="hero-tooltip">
                Profil: {user?.name || 'Peserta'}
              </span>
            )}
          </Link>

          {sidebarCompact ? (
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              aria-label="Keluar dari akun"
              className="y2k-bevel-btn y2k-btn-danger hero-nav-item group relative w-full min-h-[44px] px-0"
            >
              <LogoutIcon className="w-[18px] h-[18px]" />
              <span role="tooltip" className="hero-tooltip">
                Keluar
              </span>
            </button>
          ) : (
            <Button
              variant="danger"
              size="md"
              fullWidth
              className="min-h-[44px]"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <span className="inline-flex items-center gap-2">
                <LogoutIcon className="w-4 h-4" />
                <span>Keluar</span>
              </span>
            </Button>
          )}
        </div>
      </aside>

      {/* Mobile & Tablet Top Bar */}
      <header
        style={{
          backgroundColor: 'rgba(255, 253, 247, 0.94)',
          borderBottom: '1px solid var(--hairline-default)',
        }}
        className="lg:hidden sticky top-0 z-40 backdrop-blur-md"
      >
        <div className="px-4 h-16 flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center gap-2 min-w-0">
            <span
              style={{
                backgroundColor: 'var(--cobalt-primary)',
                color: 'var(--cobalt-on-solid)',
                boxShadow: 'var(--depth-bevel)',
              }}
              className="w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0"
            >
              <ComputerIcon className="w-5 h-5" />
            </span>
            <span className="font-pixel text-lg font-bold truncate" style={{ color: 'var(--stapler-ink)' }}>
              SDM Roadmap
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/profile"
              style={{
                backgroundColor: 'var(--manila-folder)',
                boxShadow: '0 0 0 1px var(--hairline-default)',
                color: 'var(--stapler-ink)',
              }}
              className="min-h-[44px] px-3 py-1.5 rounded-[7px] text-xs font-semibold flex items-center gap-1.5"
            >
              <span
                style={{
                  backgroundColor: 'var(--lemon-pop)',
                  color: 'var(--stamp-butter-ink)',
                }}
                className="w-6 h-6 rounded-[5px] flex items-center justify-center font-pixel text-xs font-bold"
              >
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
              <span>Profil</span>
            </Link>

            <Button
              variant="danger"
              size="sm"
              className="min-h-[44px] px-3"
              onClick={() => setShowLogoutConfirm(true)}
              aria-label="Keluar dari akun"
            >
              <span className="inline-flex items-center gap-1.5">
                <LogoutIcon className="w-4 h-4" />
                <span>Keluar</span>
              </span>
            </Button>
          </div>
        </div>
      </header>

      {/* Kanvas Kerja Utama */}
      <main className="flex-1 min-w-0 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:py-8 page-enter">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi mobile"
        style={{
          backgroundColor: 'var(--ivory-paper)',
          borderTop: '1px solid var(--hairline-default)',
          boxShadow: '0 -4px 16px rgba(36, 29, 24, 0.06)',
        }}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-1.5 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `min-h-[46px] flex flex-col items-center justify-center py-1 rounded-[6px] text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'hero-nav-item-active'
                    : 'text-[var(--pencil-tertiary)]'
                }`
              }
            >
              <Icon className="w-[17px] h-[17px] mb-0.5" />
              <span className="truncate max-w-full px-0.5">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
