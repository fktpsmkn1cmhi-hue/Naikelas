import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { roadmapService } from '../services/roadmapService';
import PixelWindow from '../components/PixelWindow';
import Stepper from '../components/Stepper';
import Button from '../components/Button';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Mascot from '../components/Mascot';
import SplitHeading from '../components/SplitHeading';
import RoadmapTimeline from '../features/roadmap/RoadmapTimeline';
import { LoadingState, EmptyState, ErrorState } from '../components/StateFeedback';
import { FolderIcon } from '../components/OfficeIcons';

export default function RoadmapPage() {
  const { progress, unlockStage } = useApp();
  const navigate = useNavigate();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRoadmap = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await roadmapService.getRoadmap(progress.roadmap);
      setRoadmap(data);
    } catch (err) {
      setError(err.message || 'Gagal memuat roadmap.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, [progress.roadmap]);

  const handleGoToValidation1 = () => {
    unlockStage(3);
    navigate('/validation-1');
  };

  return (
    <div className="space-y-6">
      <Stepper currentStage={2} unlockedStage={progress.unlockedStage} />

      <PixelWindow
        title="tahap_2_peta_roadmap.dir"
        tone="mint"
        icon={<FolderIcon className="w-4 h-4" />}
        rightSlot={roadmap && <Badge tone="neutral" className="tabular-nums">Versi v{roadmap.version}</Badge>}
        statusLeft={roadmap ? `Jalur: ${roadmap.trackName}` : 'Menunggu hasil survei'}
        statusRight="Tahap 2 / 6"
      >
        {loading ? (
          <LoadingState message="Membuka folder roadmap belajarmu..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchRoadmap} />
        ) : !roadmap ? (
          <EmptyState
            title="Roadmap belum dibuat"
            description="Selesaikan Survei Karakter AI di Tahap 1 terlebih dahulu agar Koko dapat menyusun roadmap belajarmu."
            actionLabel="Mulai Tahap 1: Survei AI"
            onAction={() => navigate('/survey')}
          />
        ) : (
          <div className="space-y-6">
            <Card variant="sticky" className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Mascot mood="happy" size={66} floating={false} />
              <div className="space-y-1">
                <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
                  {`Roadmap: ${roadmap.trackName}`}
                </SplitHeading>
                <p className="text-xs sm:text-sm m-0">{roadmap.summary}</p>
                <div className="text-xs pt-1 opacity-90">
                  Target Karier: <strong>{roadmap.careerGoal}</strong> • Waktu Belajar:{' '}
                  <strong>{roadmap.weeklyHours}</strong>
                </div>
              </div>
            </Card>

            <RoadmapTimeline roadmap={roadmap} />

            <div
              className="flex flex-wrap items-center justify-between gap-3 pt-4"
              style={{ borderTop: '1px solid var(--hairline-subtle)' }}
            >
              <Button variant="ghost" onClick={() => navigate('/survey')}>
                Ulangi Survei AI
              </Button>
              <Button variant="primary" size="lg" onClick={handleGoToValidation1}>
                Lanjut ke Tahap 3: Validasi Roadmap
              </Button>
            </div>
          </div>
        )}
      </PixelWindow>
    </div>
  );
}
