import React, { useEffect, useState } from 'react';
import { materialService } from '../../services/materialService';
import VideoMaterialPlayer from '../../components/VideoMaterialPlayer';
import PixelCard from '../../components/PixelCard';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Mascot from '../../components/Mascot';
import { LoadingState, ErrorState } from '../../components/StateFeedback';

/**
 * Panel Video Pembelajaran Sky per Level (1-5) di halaman Materi.
 * Memanfaatkan cache backend (roadmap_level_lessons): jika sudah ada, langsung diputar
 * tanpa memanggil AI ulang; jika belum, dijalankan melalui queue worker.
 */
export default function LevelVideoLessonPanel({ levelDbId, levelNumber, levelTitle }) {
  const numericId = Number(levelDbId);
  const hasValidDbId = Number.isInteger(numericId) && numericId > 0;

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [error, setError] = useState('');

  const fetchLesson = async (silent = false) => {
    if (!hasValidDbId) return;
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await materialService.getLevelLesson(numericId);
      setLesson(data);
    } catch (err) {
      if (!silent) setError(err.message || 'Gagal memuat video pembelajaran level ini.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    setLesson(null);
    setError('');
    if (hasValidDbId) {
      fetchLesson(false);
    }
  }, [numericId]);

  // Polling otomatis tiap 4 detik selama status masih processing
  useEffect(() => {
    if (!hasValidDbId || lesson?.status !== 'processing') return undefined;
    const timer = setInterval(() => {
      fetchLesson(true);
    }, 4000);
    return () => clearInterval(timer);
  }, [hasValidDbId, lesson?.status, numericId]);

  const handleGenerate = async (force = false) => {
    if (!hasValidDbId || triggering) return;
    if (
      force &&
      !window.confirm(
        'Buat ulang video level ini dengan naskah detail & editor kode? Ini akan memakai kuota AI sekali lagi lalu menyimpannya ke cache.'
      )
    ) {
      return;
    }

    setTriggering(true);
    setError('');
    try {
      const data = await materialService.generateLevelLesson(numericId, { force });
      setLesson(data);
    } catch (err) {
      setError(err.message || 'Gagal memulai pembuatan video pembelajaran.');
    } finally {
      setTriggering(false);
    }
  };

  if (!hasValidDbId) {
    return null;
  }

  if (loading && !lesson) {
    return <LoadingState message={`Mengecek video pembelajaran Sky untuk Level ${levelNumber}...`} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => fetchLesson(false)} retrying={loading} />;
  }

  if (lesson?.status === 'ready' && lesson.segments?.length > 0) {
    return (
      <div className="space-y-2">
        <VideoMaterialPlayer material={lesson} />
        <div className="flex items-center justify-between flex-wrap gap-2 px-1">
          <span className="text-xs" style={{ color: 'var(--pencil-tertiary)' }}>
            Tersimpan di cache (tidak memanggil AI ulang saat halaman dibuka).
          </span>
          <button
            type="button"
            disabled={triggering}
            onClick={() => handleGenerate(true)}
            className="text-xs font-semibold underline bg-transparent border-0 cursor-pointer min-h-[44px] px-2"
            style={{ color: 'var(--cobalt-ink)' }}
          >
            {triggering ? 'Menjadwalkan ulang...' : 'Perbarui Video dari Modul Terbaru'}
          </button>
        </div>
      </div>
    );
  }

  if (lesson?.status === 'processing') {
    const done = lesson.completed_segments || 0;
    const total = lesson.total_segments || 0;
    return (
      <PixelCard variant="blue" animate={false} className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Mascot mood="thinking" size={64} />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-pixel text-xl m-0">
                  Sky sedang menyiapkan Video Level {levelNumber}
                </h3>
                <Badge tone="butter" className="tabular-nums">
                  {total > 0 ? `${done}/${total} segmen jadi` : 'Menyusun naskah detail...'}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
                Gemini menyusun naskah detail dari isi modul, FLUX menggambar 1 ilustrasi per bab (kode langsung tampil sebagai editor), dan Gemini TTS merekam suara Bahasa Indonesia. Hasil akan disimpan di cache.
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => fetchLesson(false)}>
            Cek Progres
          </Button>
        </div>
        <div className="y2k-progress-track">
          <div
            className="y2k-progress-fill"
            style={{ transform: `scaleX(${total > 0 ? Math.max(0.12, done / total) : 0.15})` }}
          />
        </div>
      </PixelCard>
    );
  }

  return (
    <PixelCard variant="paper" animate={false} className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Mascot mood="menunjuk" size={64} />
          <div className="space-y-1">
            <h3 className="font-pixel text-xl m-0">
              Video Pembelajaran Sky — Level {levelNumber}: {levelTitle}
            </h3>
            <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
              {lesson?.status === 'failed'
                ? `Pembuatan sebelumnya sempat gagal: ${lesson.error_message || 'gangguan koneksi AI'}. Klik coba lagi untuk melanjutkan dari bagian yang belum jadi.`
                : 'Belum dibuat untuk level ini. Klik tombol di samping agar Sky menyiapkan pelajaran video detail (minimal 3 menit), ilustrasi pixel per bab, jendela editor kode, dan suara (tersimpan di cache).'}
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          size="md"
          loading={triggering}
          disabled={triggering}
          onClick={() => handleGenerate(false)}
          className="shrink-0"
        >
          {lesson?.status === 'failed' ? 'Lanjutkan / Coba Lagi' : 'Buat Video Pembelajaran'}
        </Button>
      </div>
    </PixelCard>
  );
}
