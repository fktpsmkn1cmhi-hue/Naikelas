import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { roadmapService } from '../../services/roadmapService';
import RoadmapTimeline from '../roadmap/RoadmapTimeline';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Mascot from '../../components/Mascot';
import { PixelCelebration } from '../../components/StateFeedback';

export default function RoadmapApproval() {
  const { progress, updateRoadmapRevision, approveCurrentRoadmap } = useApp();
  const navigate = useNavigate();

  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);
  const [error, setError] = useState('');
  const [celebrating, setCelebrating] = useState(false);

  const roadmap = progress.roadmap;

  const handleRequestRevision = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingAction(true);
    try {
      const revised = await roadmapService.requestRevision({
        answers: progress.surveyAnswers,
        revisionNote,
        currentVersion: roadmap.version,
      });
      updateRoadmapRevision(revised);
      setRevisionNote('');
      setShowRevisionForm(false);
    } catch (err) {
      setError(err.message || 'Gagal merevisi roadmap.');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleApprove = async () => {
    setError('');
    setLoadingAction(true);
    try {
      const approved = await roadmapService.approveRoadmap(roadmap);
      approveCurrentRoadmap(approved);
      setCelebrating(true);
      setTimeout(() => {
        navigate('/materials');
      }, 1300);
    } catch (err) {
      setError(err.message || 'Gagal menyetujui roadmap.');
      setLoadingAction(false);
    }
  };

  return (
    <div className="space-y-6">
      <PixelCelebration active={celebrating} />

      <Card variant="blue" className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Mascot mood={showRevisionForm ? 'thinking' : 'greeting'} size={70} floating={false} />
        <div className="space-y-1">
          <h2 className="font-pixel text-xl m-0 tabular-nums">
            Apakah Roadmap Versi v{roadmap.version} Ini Sudah Cocok?
          </h2>
          <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            Jika sudah sesuai, klik <strong>Setuju</strong> untuk membuka materi belajar. Jika ingin
            penyesuaian durasi atau topik, klik <strong>Minta Ubah</strong>.
          </p>
        </div>
      </Card>

      {roadmap.revisionNote && (
        <div
          className="p-3.5 rounded-[8px] text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--stamp-mint-bg)',
            color: 'var(--stamp-mint-ink)',
            boxShadow: '0 0 0 1px var(--stamp-mint-border)',
          }}
        >
          <strong>Revisi diterapkan (v{roadmap.version}):</strong> "{roadmap.revisionNote}"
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
      <div className="flex flex-wrap gap-3">
        <Button
          variant="primary"
          size="lg"
          loading={loadingAction && !showRevisionForm}
          onClick={handleApprove}
        >
          ✓ Setuju & Lanjut ke Materi
        </Button>
        <Button
          variant="ghost"
          size="lg"
          disabled={loadingAction}
          onClick={() => setShowRevisionForm((prev) => !prev)}
        >
          Minta Ubah Roadmap
        </Button>
      </div>

      {/* Form Catatan Revisi */}
      {showRevisionForm && (
        <Card variant="sticky" className="space-y-3">
          <h3 className="font-pixel text-lg m-0">Catatan Perubahan untuk Koko AI</h3>
          <form onSubmit={handleRequestRevision} className="space-y-3">
            <label htmlFor="revision-note" className="block text-xs sm:text-sm">
              Jelaskan bagian mana yang ingin disesuaikan (misalnya: "percepat durasi belajar",
              "perbanyak praktik Excel"):
            </label>
            <textarea
              id="revision-note"
              rows={3}
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              placeholder="Contoh: Tolong percepat durasi level 2 dan perbanyak latihan praktik nyata..."
              className="y2k-input"
              required
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="primary" loading={loadingAction}>
                Kirim Revisi & Buat Versi v{roadmap.version + 1}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowRevisionForm(false)}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Pratinjau Roadmap Saat Ini */}
      <div className="space-y-3">
        <h3 className="font-pixel text-lg m-0 tabular-nums">
          Pratinjau Roadmap Saat Ini (v{roadmap.version})
        </h3>
        <RoadmapTimeline roadmap={roadmap} />
      </div>
    </div>
  );
}
