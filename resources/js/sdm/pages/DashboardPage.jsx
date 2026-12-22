import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PixelWindow from '../components/PixelWindow';
import PixelCard from '../components/PixelCard';
import Stepper, { FLOW_STEPS } from '../components/Stepper';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Mascot from '../components/Mascot';
import SplitHeading from '../components/SplitHeading';
import MascotIntroModal from '../components/MascotIntroModal';
import AgentGoalWorkspace from '../features/agent/AgentGoalWorkspace';
import AgentPanel from '../AgentPanel';
import {
  ComputerIcon,
  FolderIcon,
  StickyNoteIcon,
  CheckBadgeIcon,
} from '../components/OfficeIcons';

const STAGE_GUIDANCE = {
  1: {
    mood: 'greeting',
    title: 'Kenali potensimu lewat Survei AI',
    desc: 'Jawab 6 pertanyaan singkat bersama Koko untuk memetakan latar belakang, minat, dan target kariermu.',
    cta: 'Lanjutkan ke Survei AI',
  },
  2: {
    mood: 'happy',
    title: 'Roadmap 5 level sudah tersusun',
    desc: 'Tinjau jalur Level 1 hingga Level 5 beserta alasan Koko dan kecocokan dengan lowongan target.',
    cta: 'Lanjutkan ke Roadmap',
  },
  3: {
    mood: 'thinking',
    title: 'Diskusikan & setujui roadmap sebelum belajar',
    desc: 'Koko tidak akan mengubah roadmap tanpa persetujuanmu. Setujui atau minta ubah untuk melihat dampaknya dulu.',
    cta: 'Lanjutkan ke Persetujuan Roadmap',
  },
  4: {
    mood: 'cheering',
    title: 'Lanjutkan Tugas Hari Ini & Materi 5 Level',
    desc: 'Selesaikan seluruh 5 level materi (±15 menit per tugas harian) untuk membuka Uji Kompetensi.',
    cta: 'Lanjutkan Belajar Materi',
  },
  5: {
    mood: 'thinking',
    title: 'Saatnya Uji Kompetensi (Minimal 70%)',
    desc: 'Semua 5 level tuntas. Selesaikan uji kompetensi untuk membuka Pilih Langkah dan Lowongan Kerja.',
    cta: 'Mulai Uji Kompetensi',
  },
  6: {
    mood: 'cheering',
    title: 'Pilih langkah berikutnya atau langsung lamar',
    desc: 'Kamu bisa bikin portofolio bareng Koko, pelajari lebih dalam, belajar bidang lain, atau langsung ke Lowongan.',
    cta: 'Buka Pilih Langkah',
  },
  7: {
    mood: 'cheering',
    title: 'Kamu siap melamar ke vendor lowongan kerja',
    desc: 'Lihat daftar vendor dan lowongan yang cocok dengan kompetensimu, atau lengkapi portofolio kapan saja.',
    cta: 'Lihat Lowongan Kerja',
  },
};

const POST_LOGIN_INTRO_STEPS = [
  {
    mood: 'greeting',
    heading: 'Selamat bergabung di meja kariermu',
    text: 'Di era kolaborasi Manusia dan AI, aku bertugas mengamati, menyarankan, dan menyiapkan draf — sedangkan keputusan akhir selalu ada di tanganmu.',
  },
  {
    mood: 'thinking',
    heading: 'Alur 7 tahap yang jelas dan fleksibel',
    text: 'Mulai dari Survei AI (Tahap 1), Roadmap 5 Level (Tahap 2), Persetujuan & Diskusi (Tahap 3), Materi 1–5 (Tahap 4), lalu Uji Kompetensi (Tahap 5).',
  },
  {
    mood: 'cheering',
    heading: 'Bebas pilih langkah setelah lulus uji',
    text: 'Setelah lulus uji (minimal 70%), kamu bisa memilih bikin portofolio, pelajari lebih dalam, belajar bidang lain (Tahap 6), atau langsung melamar ke Lowongan (Tahap 7).',
  },
];

export default function DashboardPage() {
  const { user, progress, markIntroSeen } = useApp();
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(() => !progress.seenIntros?.postLogin);

  const handleCloseIntro = () => {
    setShowIntro(false);
    markIntroSeen('postLogin');
  };

  const currentStage = Math.min(7, Math.max(1, progress.unlockedStage));
  const activeStepInfo = FLOW_STEPS.find((s) => s.id === currentStage) || FLOW_STEPS[0];
  const guide = STAGE_GUIDANCE[currentStage];

  const totalMaterials = (progress.roadmap?.levels?.length || 5) * 4;
  const completedMaterials = progress.completedMaterialIds.length;
  const materialRatio = totalMaterials ? Math.min(1, completedMaterials / totalMaterials) : 0;
  const materialPercent = Math.round(materialRatio * 100);
  const overallPercent = Math.min(100, Math.round((currentStage / 7) * 100));
  const matchPercent = progress.roadmap?.targetJobMatch?.matchPercent || 0;

  return (
    <div className="space-y-8">
      {/* Intro Momen 2: Setelah Login */}
      <MascotIntroModal
        open={showIntro}
        steps={POST_LOGIN_INTRO_STEPS}
        onClose={handleCloseIntro}
        finalLabel="Mengerti, Lanjutkan"
      />

      {/* FOCAL POINT: Jendela Langkah Aktif */}
      <div>
        <div className="pl-3">
          <span className="y2k-folder-tab">
            <FolderIcon className="w-3.5 h-3.5" />
            Tahap Aktif {currentStage} dari 7
          </span>
        </div>
        <PixelWindow
          title={`meja_kerja.exe — ${user?.name || 'Peserta'}`}
          tone="blue"
          icon={<ComputerIcon className="w-4 h-4" />}
          rightSlot={<Badge tone="neutral" className="tabular-nums">{overallPercent}% alur</Badge>}
          statusLeft={`Posisi aktif: ${activeStepInfo.title}`}
          statusRight={`Tahap ${currentStage} / 7`}
          bodyClassName="p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="mint">
                  <FolderIcon className="w-3.5 h-3.5" />
                  Tahap {activeStepInfo.id}: {activeStepInfo.title}
                </Badge>
                {matchPercent > 0 && (
                  <Badge tone="butter" className="tabular-nums">
                    Kecocokan lowongan: {matchPercent}%
                  </Badge>
                )}
              </div>

              <div className="space-y-2">
                <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-[34px] leading-tight m-0">
                  {guide.title}
                </SplitHeading>
                <p className="text-sm sm:text-base m-0 max-w-xl" style={{ color: 'var(--graphite-secondary)' }}>
                  {guide.desc}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" onClick={() => navigate(activeStepInfo.path)}>
                  {guide.cta}
                </Button>
                {progress.roadmap && (
                  <Button variant="ghost" onClick={() => navigate('/profile')}>
                    Jejak Kolaborasi & Profil
                  </Button>
                )}
                <Button variant="butter" size="sm" onClick={() => setShowIntro(true)}>
                  Lihat penjelasan Koko lagi
                </Button>
              </div>
            </div>

            <div className="md:col-span-4 flex justify-center md:justify-end">
              <div className="y2k-sticky-note p-4 w-full max-w-[260px] flex flex-col items-center text-center gap-2.5">
                <Mascot mood={guide.mood} size={82} />
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <StickyNoteIcon className="w-4 h-4" />
                  Catatan Koko AI
                </div>
                <p className="text-xs leading-relaxed m-0 opacity-90">
                  {progress.roadmap
                    ? `Target: ${progress.roadmap.careerGoal}. Target mingguan: ${progress.roadmap.weeklyTargetSessions || 3} kali belajar.`
                    : 'Koko membantu menyusun rencana; kamu yang selalu memegang keputusan akhir.'}
                </p>
              </div>
            </div>
          </div>
        </PixelWindow>
      </div>

      {/* TAMPILAN AGEN (Mock Cepat) */}
      <AgentGoalWorkspace />

      {/* PANEL AGEN AI TERHUBUNG BACKEND LARAVEL */}
      <AgentPanel />

      {/* LAYER PENDUKUNG 1: Stepper 7 Tahap */}
      <section className="space-y-3" aria-labelledby="stepper-heading">
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <SplitHeading as="h2" id="stepper-heading" className="font-pixel text-2xl m-0">
            Peta Perjalanan (Tahap 1–7)
          </SplitHeading>
          <span className="text-xs sm:text-sm" style={{ color: 'var(--pencil-tertiary)' }}>
            Tahap yang sudah terbuka dapat diklik kapan saja
          </span>
        </div>
        <Stepper currentStage={currentStage} unlockedStage={progress.unlockedStage} />
      </section>

      {/* LAYER PENDUKUNG 2: Ringkasan Progres (Proporsi 7/5) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <PixelCard variant="paper" interactive staggerIndex={0} className="md:col-span-7 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
                Progres materi 5 level
              </div>
              <div className="font-pixel text-3xl mt-1 tabular-nums" style={{ color: 'var(--stapler-ink)' }}>
                {progress.roadmap ? `${materialPercent}%` : '0%'}
              </div>
            </div>
            <Badge tone="neutral">
              <FolderIcon className="w-3.5 h-3.5" />
              {progress.roadmap ? `Versi v${progress.roadmap.version}` : 'Belum dibuat'}
            </Badge>
          </div>

          {progress.roadmap ? (
            <div className="space-y-2.5">
              <div className="y2k-progress-track">
                <div className="y2k-progress-fill" style={{ transform: `scaleX(${materialRatio})` }} />
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span style={{ color: 'var(--graphite-secondary)' }}>
                  Jalur: <strong style={{ color: 'var(--stapler-ink)' }}>{progress.roadmap.trackName}</strong>
                </span>
                <span className="font-semibold tabular-nums" style={{ color: 'var(--pencil-tertiary)' }}>
                  {completedMaterials} / {totalMaterials} item
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
              Selesaikan Survei AI di Tahap 1 untuk menghasilkan roadmap 5 level pertamamu.
            </p>
          )}
        </PixelCard>

        <PixelCard variant="paper" interactive staggerIndex={1} className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-2">
            <CheckBadgeIcon className="w-5 h-5" />
            <h2 className="font-pixel text-xl m-0">Status Kesiapan</h2>
          </div>

          <ul className="space-y-2.5 text-sm list-none p-0 m-0">
            <li
              className="flex items-center justify-between pb-2.5"
              style={{ borderBottom: '1px solid var(--hairline-subtle)' }}
            >
              <span style={{ color: 'var(--graphite-secondary)' }}>Persetujuan Roadmap</span>
              <Badge tone={progress.roadmap?.approved ? 'mint' : 'neutral'}>
                {progress.roadmap?.approved ? 'Disetujui' : 'Menunggu'}
              </Badge>
            </li>
            <li
              className="flex items-center justify-between pb-2.5"
              style={{ borderBottom: '1px solid var(--hairline-subtle)' }}
            >
              <span style={{ color: 'var(--graphite-secondary)' }}>Uji Kompetensi</span>
              <Badge
                tone={
                  progress.validationResult?.passed
                    ? 'mint'
                    : progress.validationResult
                    ? 'butter'
                    : 'neutral'
                }
                className="tabular-nums"
              >
                {progress.validationResult
                  ? `${progress.validationResult.score}% (${progress.validationResult.passed ? 'Lulus' : 'Ulang'})`
                  : 'Belum'}
              </Badge>
            </li>
            <li
              className="flex items-center justify-between pb-2.5"
              style={{ borderBottom: '1px solid var(--hairline-subtle)' }}
            >
              <span style={{ color: 'var(--graphite-secondary)' }}>Portofolio (Opsional)</span>
              <Badge tone={(progress.portfolioItems || []).length > 0 ? 'blue' : 'neutral'} className="tabular-nums">
                {(progress.portfolioItems || []).length} proyek
              </Badge>
            </li>
            <li className="flex items-center justify-between">
              <span style={{ color: 'var(--graphite-secondary)' }}>Vendor Lowongan</span>
              <Badge tone={progress.validationResult?.passed ? 'mint' : 'neutral'}>
                {progress.validationResult?.passed ? 'Terbuka' : 'Terkunci'}
              </Badge>
            </li>
          </ul>
        </PixelCard>
      </div>
    </div>
  );
}
