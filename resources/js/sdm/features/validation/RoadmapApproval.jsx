import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { roadmapService } from '../../services/roadmapService';
import RoadmapTimeline from '../roadmap/RoadmapTimeline';
import Button from '../../components/Button';
import PixelCard from '../../components/PixelCard';
import Badge from '../../components/Badge';
import Mascot from '../../components/Mascot';
import { PixelCelebration } from '../../components/StateFeedback';

export default function RoadmapApproval() {
  const { progress, updateRoadmapRevision, approveCurrentRoadmap, recordCollaboration } = useApp();
  const navigate = useNavigate();

  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [pendingPreview, setPendingPreview] = useState(null); // { candidate, impact }
  const [loadingAction, setLoadingAction] = useState(false);
  const [error, setError] = useState('');
  const [celebrating, setCelebrating] = useState(false);

  const roadmap = progress.roadmap;

  /**
   * Langkah 1 Diskusi Revisi: Koko menyiapkan pratinjau DAMPAK perubahan (waktu, fokus)
   * SEBELUM perubahan diterapkan. Tidak ada perubahan tanpa persetujuan pengguna.
   */
  const handlePreviewRevision = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingAction(true);
    try {
      const preview = await roadmapService.previewRevision({
        answers: progress.surveyAnswers,
        currentRoadmap: roadmap,
        revisionNote,
      });
      setPendingPreview(preview);
    } catch (err) {
      setError(err.message || 'Gagal menyiapkan pratinjau revisi roadmap.');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleConfirmRevision = () => {
    if (!pendingPreview) return;
    updateRoadmapRevision(pendingPreview.candidate);
    recordCollaboration({
      topic: 'Revisi Roadmap',
      kokoSuggestion: `Usulan roadmap v${pendingPreview.candidate.version} (${pendingPreview.impact.paceImpact})`,
      decision: 'Ubah',
      reason: pendingPreview.impact.note,
    });
    setPendingPreview(null);
    setRevisionNote('');
    setShowRevisionForm(false);
  };

  const handleRejectPreview = () => {
    if (pendingPreview) {
      recordCollaboration({
        topic: 'Revisi Roadmap',
        kokoSuggestion: `Usulan roadmap v${pendingPreview.candidate.version} (${pendingPreview.impact.paceImpact})`,
        decision: 'Tolak',
        reason: 'Pengguna batal menerapkan revisi setelah melihat dampak estimasi waktu.',
      });
    }
    setPendingPreview(null);
  };

  const handleApprove = async () => {
    setError('');
    setLoadingAction(true);
    try {
      const approved = await roadmapService.approveRoadmap(roadmap);
      approveCurrentRoadmap(approved);
      recordCollaboration({
        topic: 'Persetujuan Roadmap',
        kokoSuggestion: `Roadmap 5 level v${roadmap.version} (${roadmap.totalWeeks} minggu) untuk ${roadmap.careerGoal}`,
        decision: 'Terima',
        reason: 'Pengguna menyetujui struktur 5 level dan lanjut ke tahap materi.',
      });
      setCelebrating(true);
      setTimeout(() => {
        navigate('/materials');
      }, 1200);
    } catch (err) {
      setError(err.message || 'Gagal menyetujui roadmap.');
      setLoadingAction(false);
    }
  };

  return (
    <div className="space-y-6">
      <PixelCelebration active={celebrating} />

      <PixelCard variant="blue" animate={false} className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Mascot mood={showRevisionForm || pendingPreview ? 'thinking' : 'greeting'} size={70} />
        <div className="space-y-1">
          <h2 className="font-pixel text-2xl m-0 tabular-nums">
            Diskusikan Roadmap v{roadmap.version} Bersama Koko
          </h2>
          <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
            Koko tidak akan mengubah roadmap tanpa persetujuanmu. Jika kamu meminta ubah, Koko akan
            menunjukkan dampaknya terhadap estimasi waktu terlebih dahulu.
          </p>
        </div>
      </PixelCard>

      {roadmap.revisionNote && (
        <div
          className="p-3.5 rounded-[8px] text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--stamp-mint-bg)',
            color: 'var(--stamp-mint-ink)',
            boxShadow: '0 0 0 1px var(--stamp-mint-border)',
          }}
        >
          <strong>Revisi aktif (v{roadmap.version}):</strong> "{roadmap.revisionNote}"
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-[8px] text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--stamp-blush-bg)',
            color: 'var(--stamp-blush-ink)',
            boxShadow: '0 0 0 1px var(--stamp-blush-border)',
          }}
        >
          {error}
        </div>
      )}

      {/* Aksi Validasi */}
      {!pendingPreview && (
        <div className="flex flex-wrap gap-3">
          <Button
            variant="primary"
            size="lg"
            loading={loadingAction && !showRevisionForm}
            onClick={handleApprove}
          >
            ✓ Setuju & Mulai Materi 5 Level
          </Button>
          <Button
            variant="butter"
            size="lg"
            disabled={loadingAction}
            onClick={() => setShowRevisionForm((prev) => !prev)}
          >
            Minta Ubah Roadmap
          </Button>
        </div>
      )}

      {/* Form Catatan Revisi */}
      {showRevisionForm && !pendingPreview && (
        <PixelCard variant="sticky" animate={false} className="space-y-3">
          <h3 className="font-pixel text-xl m-0">Apa yang ingin kamu ubah?</h3>
          <form onSubmit={handlePreviewRevision} className="space-y-3">
            <label htmlFor="revision-note" className="block text-xs sm:text-sm">
              Contoh: "percepat durasi belajar", "buat jadwal lebih santai", atau "perbanyak latihan praktik".
            </label>
            <textarea
              id="revision-note"
              rows={3}
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              placeholder="Tulis penyesuaian yang kamu inginkan..."
              className="y2k-input"
              required
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="primary" loading={loadingAction}>
                Lihat Dampak Perubahan Dulu
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowRevisionForm(false)}>
                Batal
              </Button>
            </div>
          </form>
        </PixelCard>
      )}

      {/* Pratinjau Dampak Perubahan SEBELUM Disetujui Pengguna */}
      {pendingPreview && (
        <PixelCard variant="lavender" animate={false} className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-pixel text-2xl m-0">
              Dampak Perubahan Sebelum Disetujui (v{pendingPreview.candidate.version})
            </h3>
            <Badge tone="butter">Menunggu Keputusanmu</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm tabular-nums">
            <div className="y2k-subpanel p-3.5">
              <div className="text-xs" style={{ color: 'var(--pencil-tertiary)' }}>Estimasi Waktu Lama</div>
              <div className="font-pixel text-2xl">{pendingPreview.impact.oldWeeks} minggu</div>
            </div>
            <div className="y2k-subpanel p-3.5" style={{ backgroundColor: 'var(--cobalt-tint)' }}>
              <div className="text-xs" style={{ color: 'var(--cobalt-ink)' }}>Estimasi Waktu Baru</div>
              <div className="font-pixel text-2xl" style={{ color: 'var(--cobalt-ink)' }}>
                {pendingPreview.impact.newWeeks} minggu
              </div>
            </div>
          </div>

          <p className="text-sm m-0" style={{ color: 'var(--stapler-ink)' }}>
            <strong>Ringkasan dampak:</strong> {pendingPreview.impact.paceImpact}
          </p>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" onClick={handleConfirmRevision}>
              Terima & Terapkan Versi v{pendingPreview.candidate.version}
            </Button>
            <Button variant="ghost" onClick={() => setPendingPreview(null)}>
              Ubah Catatan
            </Button>
            <Button variant="danger" onClick={handleRejectPreview}>
              Tolak Perubahan
            </Button>
          </div>
        </PixelCard>
      )}

      {/* Pratinjau Roadmap 5 Level */}
      <div className="space-y-3">
        <h3 className="font-pixel text-xl m-0 tabular-nums">
          Pratinjau Roadmap 5 Level Saat Ini (v{roadmap.version})
        </h3>
        <RoadmapTimeline roadmap={roadmap} />
      </div>
    </div>
  );
}
