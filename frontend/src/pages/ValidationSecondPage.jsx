import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PixelWindow from '../components/PixelWindow';
import Stepper from '../components/Stepper';
import SplitHeading from '../components/SplitHeading';
import CompetencyQuiz from '../features/validation/CompetencyQuiz';
import { EmptyState } from '../components/StateFeedback';
import { CheckBadgeIcon } from '../components/OfficeIcons';

export default function ValidationSecondPage() {
  const { progress } = useApp();
  const navigate = useNavigate();

  const isUnlocked = progress.unlockedStage >= 5;

  return (
    <div className="space-y-6">
      <Stepper currentStage={5} unlockedStage={progress.unlockedStage} />

      <PixelWindow
        title="tahap_5_uji_kompetensi.exam"
        tone="butter"
        icon={<CheckBadgeIcon className="w-4 h-4" />}
        statusLeft="Syarat lulus: skor minimal 70%"
        statusRight="Tahap 5 / 6"
      >
        <div className="mb-5 space-y-1">
          <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
            Tahap 5: Validasi User (Kedua)
          </SplitHeading>
          <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            Evaluasi akhir untuk mengukur kesiapan kerjamu sebelum masuk ke penyaluran lowongan.
          </p>
        </div>

        {!isUnlocked ? (
          <EmptyState
            title="Tahap 5 masih terkunci"
            description="Selesaikan minimal 4 item materi (1 level penuh) di Tahap 4 terlebih dahulu untuk membuka uji kompetensi."
            actionLabel="Ke Tahap 4: Materi & Arahan"
            onAction={() => navigate('/materials')}
          />
        ) : (
          <CompetencyQuiz />
        )}
      </PixelWindow>
    </div>
  );
}
