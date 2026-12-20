import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PixelWindow from '../components/PixelWindow';
import Card from '../components/Card';
import Button from '../components/Button';
import Mascot from '../components/Mascot';
import { EmptyState } from '../components/StateFeedback';
import { FolderIcon, DocumentIcon, ComputerIcon } from '../components/OfficeIcons';

function formatDate(iso) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function ProfilePage() {
  const { user, progress, resetProgress } = useApp();
  const navigate = useNavigate();

  const handleReset = () => {
    if (window.confirm('Yakin ingin mereset seluruh progres survei & roadmap demo dari awal?')) {
      resetProgress();
      navigate('/dashboard');
    }
  };

  return (
    <div className="space-y-6">
      <PixelWindow
        title="profil_pengguna.card"
        tone="blue"
        icon={<ComputerIcon className="w-4 h-4" />}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Mascot mood="happy" size={72} floating={false} />
            <div>
              <h1 className="font-pixel text-2xl m-0">{user?.name || 'Peserta SDM'}</h1>
              <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
                {user?.email}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span
                  className="y2k-pill"
                  style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-ink)' }}
                >
                  {user?.status || 'Peserta Siap Kerja'}
                </span>
                <span
                  className="y2k-pill tabular-nums"
                  style={{ backgroundColor: 'var(--stamp-mint-bg)', color: 'var(--stamp-mint-ink)' }}
                >
                  Tahap Terbuka: {progress.unlockedStage}/6
                </span>
              </div>
            </div>
          </div>

          <Button variant="danger" size="sm" onClick={handleReset}>
            Reset Progres Demo
          </Button>
        </div>
      </PixelWindow>

      <PixelWindow
        title="riwayat_survei_ai.log"
        tone="lavender"
        icon={<DocumentIcon className="w-4 h-4" />}
      >
        {progress.surveyHistory.length === 0 ? (
          <EmptyState
            title="Belum ada riwayat survei"
            description="Selesaikan survei bersama Koko AI di Tahap 1 agar hasil analisismu tercatat di sini."
            actionLabel="Mulai Survei AI"
            onAction={() => navigate('/survey')}
          />
        ) : (
          <div className="space-y-3">
            {progress.surveyHistory.map((item, idx) => (
              <Card key={item.id} variant="cream" className="space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-pixel text-base tabular-nums">
                    Survei #{progress.surveyHistory.length - idx}
                  </span>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--ink-tertiary)' }}>
                    {formatDate(item.submittedAt)}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  <div>
                    <span style={{ color: 'var(--ink-tertiary)' }}>Latar Belakang:</span>{' '}
                    <strong>{item.answers?.background || '-'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--ink-tertiary)' }}>Jurusan:</span>{' '}
                    <strong>{item.answers?.major || '-'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--ink-tertiary)' }}>Minat:</span>{' '}
                    <strong>{item.answers?.interest || '-'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--ink-tertiary)' }}>Target Karier:</span>{' '}
                    <strong>{item.answers?.careerGoal || '-'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--ink-tertiary)' }}>Waktu Belajar:</span>{' '}
                    <strong>{item.answers?.weeklyHours || '-'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--ink-tertiary)' }}>Skill Awal:</span>{' '}
                    <strong>
                      {Array.isArray(item.answers?.skills)
                        ? item.answers.skills.join(', ')
                        : item.answers?.skills || '-'}
                    </strong>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PixelWindow>

      <PixelWindow
        title="riwayat_roadmap_dan_revisi.dir"
        tone="mint"
        icon={<FolderIcon className="w-4 h-4" />}
      >
        {progress.roadmapHistory.length === 0 ? (
          <EmptyState
            title="Belum ada riwayat roadmap"
            description="Roadmap yang dihasilkan atau direvisi akan tersimpan otomatis di folder ini."
            actionLabel="Ke Dashboard"
            onAction={() => navigate('/dashboard')}
          />
        ) : (
          <div className="space-y-3">
            {progress.roadmapHistory.map((rm) => (
              <Card
                key={rm.id}
                variant="paper"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-pixel text-base tabular-nums">
                      Versi v{rm.version} — {rm.trackName}
                    </span>
                    <span
                      className="y2k-pill"
                      style={
                        rm.approved
                          ? { backgroundColor: 'var(--stamp-mint-bg)', color: 'var(--stamp-mint-ink)' }
                          : { backgroundColor: 'var(--stamp-butter-bg)', color: 'var(--stamp-butter-ink)' }
                      }
                    >
                      {rm.approved ? 'Disetujui' : 'Draft / Revisi'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
                    Target: {rm.careerGoal}
                    {rm.revisionNote ? ` • Catatan revisi: "${rm.revisionNote}"` : ''}
                  </p>
                </div>
                <span className="text-xs tabular-nums shrink-0" style={{ color: 'var(--ink-muted)' }}>
                  {formatDate(rm.createdAt)}
                </span>
              </Card>
            ))}
          </div>
        )}
      </PixelWindow>
    </div>
  );
}
