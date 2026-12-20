import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useApp } from '../../context/AppContext';
import { materialService } from '../../services/materialService';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Mascot from '../../components/Mascot';
import SplitHeading from '../../components/SplitHeading';
import {
  LoadingState,
  EmptyState,
  ErrorState,
  PixelCelebration,
} from '../../components/StateFeedback';
import { StickyNoteIcon, DocumentIcon, ComputerIcon, CheckBadgeIcon } from '../../components/OfficeIcons';

const TYPE_META = {
  article: { label: 'Artikel', tone: 'blue' },
  video: { label: 'Video', tone: 'blush' },
  exercise: { label: 'Latihan', tone: 'lavender' },
  quiz: { label: 'Kuis Singkat', tone: 'butter' },
};

export default function MaterialsWorkspace() {
  const { progress, setMaterialCompleted } = useApp();
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [activeLevelIdx, setActiveLevelIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [celebrating, setCelebrating] = useState(false);

  const loadMaterials = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await materialService.getMaterials(progress.roadmap);
      setGroups(data);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar materi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, [progress.roadmap]);

  useEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => clearTimeout(timer);
  }, [activeLevelIdx, loading]);

  if (loading) return <LoadingState message="Menyiapkan buku catatan dan materi belajarmu..." />;
  if (error) return <ErrorState message={error} onRetry={loadMaterials} />;
  if (!progress.roadmap || groups.length === 0) {
    return (
      <EmptyState
        title="Materi belum tersedia"
        description="Setujui roadmap belajarmu di Tahap 3 terlebih dahulu agar daftar materi dan arahan AI terbuka."
        actionLabel="Ke Tahap 3: Validasi Roadmap"
        onAction={() => navigate('/validation-1')}
      />
    );
  }

  const totalItems = groups.reduce((acc, g) => acc + g.items.length, 0);
  const completedCount = progress.completedMaterialIds.length;
  const progressRatio = totalItems ? Math.min(1, completedCount / totalItems) : 0;
  const percent = Math.round(progressRatio * 100);
  const activeGroup = groups[activeLevelIdx] || groups[0];
  const canProceedToStage5 = completedCount >= 4;

  const handleToggleDone = async (itemId) => {
    const currentlyDone = progress.completedMaterialIds.includes(itemId);
    setTogglingId(itemId);
    try {
      const res = await materialService.toggleCompleteItem(itemId, currentlyDone);
      setMaterialCompleted(res.itemId, res.completed, totalItems);
      if (res.completed && completedCount + 1 === 4) {
        setCelebrating(true);
        setTimeout(() => setCelebrating(false), 1800);
      }
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PixelCelebration active={celebrating} />

      {/* Ringkasan Progres Checklist */}
      <div className="y2k-panel p-4 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2 text-xs sm:text-sm">
          <span className="font-semibold tabular-nums" style={{ color: 'var(--stapler-ink)' }}>
            Checklist progres materi: {completedCount} / {totalItems} selesai
          </span>
          <span className="font-pixel text-base tabular-nums" style={{ color: 'var(--folder-sky-ink)' }}>
            {percent}%
          </span>
        </div>
        <div className="y2k-progress-track">
          <div className="y2k-progress-fill" style={{ transform: `scaleX(${progressRatio})` }} />
        </div>
        <p className="text-xs m-0" style={{ color: 'var(--graphite-secondary)' }}>
          {canProceedToStage5
            ? 'Minimal 1 level sudah selesai. Tahap 5 (Uji Kompetensi) kini terbuka.'
            : 'Selesaikan minimal 4 item (1 level penuh) untuk membuka Tahap 5 (Uji Kompetensi).'}
        </p>
      </div>

      {/* Tab Pilih Level */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih Level Materi">
        {groups.map((grp, idx) => {
          const doneInGrp = grp.items.filter((it) =>
            progress.completedMaterialIds.includes(it.id)
          ).length;
          return (
            <button
              key={grp.levelId}
              role="tab"
              aria-selected={idx === activeLevelIdx}
              type="button"
              onClick={() => setActiveLevelIdx(idx)}
              className="y2k-tab tabular-nums"
            >
              Level {grp.levelNumber} ({doneInGrp}/{grp.items.length})
            </button>
          );
        })}
      </div>

      {/* Kotak Arahan AI (permukaan sticky datar di dalam window, bukan nested card) */}
      <div className="y2k-sticky-note p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Mascot mood="cheering" size={60} />
        <div className="space-y-1">
          <div className="text-xs font-semibold flex items-center gap-1.5">
            <StickyNoteIcon className="w-4 h-4" />
            Langkah berikutnya untukmu (Level {activeGroup.levelNumber})
          </div>
          <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--stapler-ink)' }}>
            {activeGroup.aiGuidance}
          </p>
        </div>
      </div>

      {/* Daftar Item Materi */}
      <div className="space-y-4">
        <SplitHeading as="h2" className="font-pixel text-xl m-0">
          {`Level ${activeGroup.levelNumber}: ${activeGroup.levelTitle}`}
        </SplitHeading>

        {activeGroup.items.map((item, idx) => {
          const isDone = progress.completedMaterialIds.includes(item.id);
          const meta = TYPE_META[item.type] || TYPE_META.article;
          const selectedQuiz = quizAnswers[item.id];

          return (
            <Card
              key={item.id}
              variant={isDone ? 'mint' : 'paper'}
              interactive
              staggerIndex={idx}
              className="space-y-3"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    <span className="text-xs tabular-nums" style={{ color: 'var(--pencil-tertiary)' }}>
                      {item.duration}
                    </span>
                    {isDone && (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold"
                        style={{ color: 'var(--stamp-mint-ink)' }}
                      >
                        <CheckBadgeIcon className="w-4 h-4" /> Selesai
                      </span>
                    )}
                  </div>
                  <h3 className="font-pixel text-lg m-0">{item.title}</h3>
                </div>

                <Button
                  variant={isDone ? 'ghost' : 'mint'}
                  size="sm"
                  loading={togglingId === item.id}
                  onClick={() => handleToggleDone(item.id)}
                >
                  {isDone ? '✓ Sudah Selesai' : 'Tandai Selesai'}
                </Button>
              </div>

              {item.summary && (
                <p className="text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
                  {item.summary}
                </p>
              )}

              {item.type === 'article' && item.content && (
                <div className="y2k-subpanel p-3.5 text-xs sm:text-sm whitespace-pre-line">
                  <div className="flex items-center gap-1.5 font-semibold mb-1.5" style={{ color: 'var(--folder-sky-ink)' }}>
                    <DocumentIcon className="w-4 h-4" /> Ringkasan materi
                  </div>
                  {item.content}
                </div>
              )}

              {item.type === 'video' && (
                <div className="y2k-monitor p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-2">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg pl-0.5"
                    style={{ backgroundColor: 'var(--folder-sky)', color: 'var(--folder-sky-ink)' }}
                  >
                    ▶
                  </div>
                  <div className="font-pixel text-base" style={{ color: 'var(--monitor-ink)' }}>
                    {item.videoPlaceholderLabel}
                  </div>
                  <span
                    className="text-xs flex items-center gap-1"
                    style={{ color: 'var(--monitor-muted)' }}
                  >
                    <ComputerIcon className="w-3.5 h-3.5" /> Embed Video Placeholder
                  </span>
                </div>
              )}

              {item.type === 'exercise' && item.checklist && (
                <ul className="y2k-subpanel space-y-1.5 text-xs sm:text-sm p-3.5 list-disc pl-6 m-0">
                  {item.checklist.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              )}

              {item.type === 'quiz' && item.options && (
                <div className="y2k-subpanel p-3.5 space-y-2.5">
                  <div className="text-sm font-semibold" style={{ color: 'var(--stapler-ink)' }}>
                    {item.question}
                  </div>
                  <div className="space-y-2">
                    {item.options.map((opt, optIdx) => {
                      const picked = selectedQuiz === optIdx;
                      const isCorrect = optIdx === item.correctIndex;
                      let optStyle = {
                        backgroundColor: 'var(--ivory-paper)',
                        color: 'var(--stapler-ink)',
                        boxShadow: '0 0 0 1px var(--hairline-default)',
                      };
                      if (picked && isCorrect) {
                        optStyle = {
                          backgroundColor: 'var(--stamp-mint-bg)',
                          color: 'var(--stamp-mint-ink)',
                          boxShadow: '0 0 0 1.5px var(--stamp-mint-ink)',
                        };
                      } else if (picked && !isCorrect) {
                        optStyle = {
                          backgroundColor: 'var(--stamp-blush-bg)',
                          color: 'var(--stamp-blush-ink)',
                          boxShadow: '0 0 0 1.5px var(--stamp-blush-ink)',
                        };
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [item.id]: optIdx }))}
                          style={optStyle}
                          className="w-full min-h-[42px] text-left px-3.5 py-2 rounded-[7px] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selectedQuiz !== undefined && (
                    <div
                      className="text-xs font-semibold"
                      style={{
                        color:
                          selectedQuiz === item.correctIndex
                            ? 'var(--stamp-mint-ink)'
                            : 'var(--stamp-blush-ink)',
                      }}
                    >
                      {selectedQuiz === item.correctIndex
                        ? 'Jawaban tepat. Kamu bisa klik Tandai Selesai.'
                        : 'Jawaban kurang tepat. Coba pilih langkah yang lebih terstruktur.'}
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Aksi Lanjut ke Tahap 5 */}
      <div
        className="pt-4 flex flex-wrap items-center justify-between gap-3"
        style={{ borderTop: '1px solid var(--hairline-subtle)' }}
      >
        <Button variant="ghost" onClick={() => navigate('/roadmap')}>
          Kembali ke Roadmap
        </Button>
        <Button
          variant="primary"
          size="lg"
          disabled={!canProceedToStage5}
          onClick={() => navigate('/validation-2')}
        >
          Lanjut ke Tahap 5: Uji Kompetensi
        </Button>
      </div>
    </div>
  );
}
