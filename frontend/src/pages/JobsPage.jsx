import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PixelWindow from '../components/PixelWindow';
import Stepper from '../components/Stepper';
import SplitHeading from '../components/SplitHeading';
import JobBoard from '../features/jobs/JobBoard';
import { EmptyState } from '../components/StateFeedback';
import { BriefcaseIcon } from '../components/OfficeIcons';

export default function JobsPage() {
  const { progress } = useApp();
  const navigate = useNavigate();

  const isUnlocked = progress.unlockedStage >= 6;

  return (
    <div className="space-y-6">
      <Stepper currentStage={6} unlockedStage={progress.unlockedStage} />

      <PixelWindow
        title="tahap_6_vendor_lowongan_kerja.app"
        tone="pink"
        icon={<BriefcaseIcon className="w-4 h-4" />}
        statusLeft="Daftar mitra lowongan kerja (data contoh)"
        statusRight="Tahap 6 / 6"
      >
        <div className="mb-5 space-y-1">
          <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
            Tahap 6: Vendor Penyedia Lowongan Kerja
          </SplitHeading>
          <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            Temukan mitra perusahaan dan lowongan yang sesuai dengan kompetensi yang telah kamu kuasai.
          </p>
        </div>

        {!isUnlocked ? (
          <EmptyState
            title="Akses lowongan masih terkunci"
            description="Lulus Uji Kompetensi (Validasi Kedua) di Tahap 5 dengan skor minimal 70% untuk membuka penyaluran lowongan mitra."
            actionLabel="Ke Tahap 5: Uji Kompetensi"
            onAction={() => navigate('/validation-2')}
          />
        ) : (
          <JobBoard />
        )}
      </PixelWindow>
    </div>
  );
}
