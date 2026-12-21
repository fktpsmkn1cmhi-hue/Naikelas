import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import PixelWindow from '../components/PixelWindow';
import Button from '../components/Button';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Mascot from '../components/Mascot';
import SplitHeading from '../components/SplitHeading';
import HeroSidebar from '../components/HeroSidebar';
import MascotIntroModal from '../components/MascotIntroModal';
import { useApp } from '../context/AppContext';
import {
  ComputerIcon,
  FolderIcon,
  DocumentIcon,
  BriefcaseIcon,
  StickyNoteIcon,
  CheckBadgeIcon,
} from '../components/OfficeIcons';

gsap.registerPlugin(ScrollTrigger);

const TRACK_PREVIEWS = {
  web: {
    label: 'Web & Aplikasi Digital',
    role: 'Junior Front-End Web Developer',
    hours: '6–10 jam / minggu',
    levels: [
      { level: 'Level 1', title: 'Fondasi HTML5, CSS & Etika Kerja Digital', duration: '2 minggu' },
      { level: 'Level 2', title: 'Layout Responsif & JavaScript Dasar', duration: '3 minggu' },
      { level: 'Level 3', title: 'Mini Proyek Portofolio & Git', duration: '3 minggu' },
      { level: 'Level 4', title: 'CV Siap Kerja & Simulasi Interview', duration: '1 minggu' },
    ],
    sampleJob: {
      title: 'Junior Front-End Web Developer',
      vendor: 'PT Karya Digital Nusantara',
      location: 'Jakarta Selatan (Hybrid)',
      salary: 'Rp 4.500.000 – Rp 6.000.000',
      match: 94,
    },
  },
  admin: {
    label: 'Administrasi Kantor & Data',
    role: 'Staff Administrasi & Data Entry',
    hours: '6–10 jam / minggu',
    levels: [
      { level: 'Level 1', title: 'Korespondensi & Pengarsipan Digital', duration: '2 minggu' },
      { level: 'Level 2', title: 'Excel Praktis: Rumus IF, XLOOKUP & Pivot', duration: '3 minggu' },
      { level: 'Level 3', title: 'Notulensi, Jadwal & Email Profesional', duration: '2 minggu' },
      { level: 'Level 4', title: 'Tes Kecepatan Data & Simulasi Wawancara', duration: '1 minggu' },
    ],
    sampleJob: {
      title: 'Staff Administrasi & Data Entry',
      vendor: 'CV Harmoni Solusi Kantor',
      location: 'Bandung (WFO)',
      salary: 'Rp 3.800.000 – Rp 4.800.000',
      match: 91,
    },
  },
  design: {
    label: 'Desain Grafis & Konten',
    role: 'Junior Social Media & Visual Designer',
    hours: '6–10 jam / minggu',
    levels: [
      { level: 'Level 1', title: 'Tipografi, Warna & Canva / Figma Dasar', duration: '2 minggu' },
      { level: 'Level 2', title: 'Konten Carousel & Copywriting Singkat', duration: '3 minggu' },
      { level: 'Level 3', title: 'Simulasi Brief Klien & Portofolio Visual', duration: '3 minggu' },
      { level: 'Level 4', title: 'Pitching Karya & Kesiapan Kerja', duration: '1 minggu' },
    ],
    sampleJob: {
      title: 'Junior Social Media & Visual Designer',
      vendor: 'Studio Pastel Kreatif',
      location: 'Remote (Seluruh Indonesia)',
      salary: 'Rp 4.000.000 – Rp 5.200.000',
      match: 89,
    },
  },
};

const LANDING_INTRO_STEPS = [
  {
    mood: 'greeting',
    heading: 'Halo, aku Koko dari SDM Roadmap',
    text: 'Selamat datang di meja kerja karier digital. Website ini dirancang untuk membantu siswa SMK/SMA, fresh graduate, dan pencari kerja menyiapkan kompetensi yang benar-benar dibutuhkan di dunia kerja.',
  },
  {
    mood: 'thinking',
    heading: 'Bagaimana cara kerjanya?',
    text: 'Dimulai dari survei singkat untuk mengenali kemampuanmu, lalu sistem menyusun roadmap belajar bertahap yang bisa kamu revisi, lengkap dengan materi dan latihan mandiri.',
  },
  {
    mood: 'cheering',
    heading: 'Dari belajar hingga melamar kerja',
    text: 'Setelah lulus uji kesiapan kerja, kamu langsung diarahkan ke daftar vendor penyedia lowongan kerja yang cocok dengan skill-mu. Yuk jelajahi beranda atau langsung daftar.',
  },
];

export default function LandingPage() {
  const { user, progress, markIntroSeen } = useApp();
  const [selectedTrackKey, setSelectedTrackKey] = useState('web');
  const [showIntro, setShowIntro] = useState(() => !user && !progress.seenIntros?.landing);
  const activeTrack = TRACK_PREVIEWS[selectedTrackKey];
  const routeSectionRef = useRef(null);

  const handleCloseIntro = () => {
    setShowIntro(false);
    markIntroSeen('landing');
  };

  // Satu momen scroll utama di beranda (GSAP + ScrollTrigger):
  // Garis jalur roadmap tergambar sendiri saat pengunjung menggulir melewati section peta level.
  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const line = routeSectionRef.current?.querySelector('.roadmap-scroll-line');
      if (!line || reduced) return;

      const length = line.getTotalLength();
      gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });

      gsap.to(line, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: routeSectionRef.current,
          start: 'top 78%',
          end: 'bottom 60%',
          scrub: 0.6,
        },
      });
    },
    { scope: routeSectionRef, dependencies: [selectedTrackKey] }
  );

  useEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 90);
    return () => clearTimeout(timer);
  }, [selectedTrackKey]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Intro Momen 1: Pertama kali masuk ke website (sebelum login) */}
      <MascotIntroModal
        open={showIntro}
        title="koko_pengantar_sdm_roadmap.exe"
        steps={LANDING_INTRO_STEPS}
        onClose={handleCloseIntro}
        finalLabel="Jelajahi Website"
      />

      {/* Sidebar Hero (mengecil ke mode logo saja saat di-scroll lewat hero via ScrollTrigger) */}
      <HeroSidebar heroTriggerSelector="#hero-section" />

      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-20 sm:space-y-28">
          {/* SECTION 1: Public Opening */}
          <section id="hero-section" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-5">
            <SplitHeading
              as="h1"
              immediate
              className="font-pixel text-4xl sm:text-5xl leading-[1.12] m-0"
            >
              Dari bingung mulai belajar sampai siap melamar kerja
            </SplitHeading>

            <p className="text-base sm:text-lg m-0 max-w-xl" style={{ color: 'var(--graphite-secondary)' }}>
              SDM Roadmap membantu siswa SMK/SMA, fresh graduate, dan pencari kerja menyusun peta
              belajar bertahap bersama asisten AI, menguji kesiapan, lalu terhubung ke lowongan yang
              cocok dengan skill.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/register">
                <Button variant="primary" size="lg">Mulai Survei Gratis</Button>
              </Link>
              <Link to="/login">
                <Button variant="ghost" size="lg">Masuk Akun Demo</Button>
              </Link>
              <Button variant="butter" size="sm" onClick={() => setShowIntro(true)}>
                Lihat penjelasan Koko lagi
              </Button>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="pl-3">
              <span className="y2k-folder-tab">
                <FolderIcon className="w-3.5 h-3.5" />
                Meja Karier
              </span>
            </div>
            <PixelWindow
              title="koko_asisten_karier.exe"
              tone="blue"
              icon={<ComputerIcon className="w-4 h-4" />}
              statusLeft="Status: Siap membantu"
              statusRight="Mode Demo"
              bodyClassName="p-5 sm:p-6"
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <Mascot mood="greeting" size={108} />
                <div className="font-pixel text-xl" style={{ color: 'var(--stapler-ink)' }}>
                  Koko AI, asisten karier kantor
                </div>
                <p className="text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
                  Ceritakan jurusan, minat, dan waktu belajarmu lewat chat singkat. Peta belajarmu
                  disusun bertahap sebelum kamu mulai belajar.
                </p>
              </div>
            </PixelWindow>
          </div>
        </section>

        {/* SECTION 2: Masalah Nyata & Perbandingan */}
        <section id="masalah" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <SplitHeading as="h2" className="font-pixel text-2xl sm:text-3xl m-0">
              Belajar keras saja tidak cukup kalau arahnya belum jelas
            </SplitHeading>
            <p className="text-sm sm:text-base m-0" style={{ color: 'var(--graphite-secondary)' }}>
              Banyak pencari kerja pemula kehabisan waktu menonton materi acak tanpa tahu skill mana
              yang benar-benar diuji saat melamar.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card variant="cream" interactive staggerIndex={0} className="space-y-2.5">
              <h3 className="font-pixel text-lg m-0">Belajar Tanpa Peta</h3>
              <ul className="space-y-2 text-sm m-0 pl-5" style={{ color: 'var(--graphite-secondary)' }}>
                <li>Materi loncat-loncat tanpa urutan level</li>
                <li>Tidak ada tolok ukur apakah sudah siap kerja</li>
                <li>Sulit memilah lowongan yang ramah pemula</li>
              </ul>
            </Card>

            <Card variant="blue" interactive staggerIndex={1} className="space-y-2.5">
              <h3 className="font-pixel text-lg m-0">Dengan SDM Roadmap</h3>
              <ul className="space-y-2 text-sm m-0 pl-5" style={{ color: 'var(--stapler-ink)' }}>
                <li>Jalur disusun dari kemampuan dan jam belajarmu</li>
                <li>Materi, latihan, dan kuis singkat per level</li>
                <li>Rekomendasi lowongan dengan persentase kecocokan</li>
              </ul>
            </Card>
          </div>
        </section>

        {/* SECTION 3: Simulasi Pilihan Bidang Karier */}
        <section id="simulasi" className="space-y-5">
          <div className="max-w-2xl space-y-2">
            <SplitHeading as="h2" className="font-pixel text-2xl sm:text-3xl m-0">
              Pilih minat kerjamu dan lihat contoh peta belajarnya
            </SplitHeading>
            <p className="text-sm sm:text-base m-0" style={{ color: 'var(--graphite-secondary)' }}>
              Data di bawah ini adalah contoh simulasi. Pilih salah satu bidang untuk melihat jalur
              level dan contoh lowongan yang cocok.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Pilih contoh bidang karier">
            {Object.entries(TRACK_PREVIEWS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedTrackKey(key)}
                aria-pressed={key === selectedTrackKey}
                className="y2k-tab"
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* SECTION 4: Momen Scroll Utama — Jalur Roadmap Tergambar Saat Di-scroll */}
        <section ref={routeSectionRef} aria-labelledby="preview-roadmap-heading">
          <div className="pl-3">
            <span className="y2k-folder-tab">
              <FolderIcon className="w-3.5 h-3.5" />
              Contoh Jalur 4 Level
            </span>
          </div>
          <PixelWindow
            title={`contoh_roadmap_${selectedTrackKey}.dir`}
            tone="mint"
            icon={<FolderIcon className="w-4 h-4" />}
            rightSlot={<Badge tone="neutral">Contoh Data</Badge>}
            statusLeft={`Target contoh: ${activeTrack.role}`}
            statusRight={`Estimasi ${activeTrack.hours}`}
            bodyClassName="p-5 sm:p-7"
          >
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <SplitHeading
                    as="h2"
                    id="preview-roadmap-heading"
                    className="font-pixel text-2xl m-0"
                  >
                    {activeTrack.role}
                  </SplitHeading>
                  <p className="text-sm m-0 mt-1" style={{ color: 'var(--graphite-secondary)' }}>
                    Gulir halaman untuk melihat garis jalur belajar yang menghubungkan Level 1 hingga Level 4.
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--stamp-mint-ink)' }}>
                  4 Level Terstruktur
                </span>
              </div>

              {/* Garis jalur SVG yang tergambar sendiri mengikuti scroll (GSAP ScrollTrigger) */}
              <div className="hidden lg:block px-8" aria-hidden="true">
                <svg viewBox="0 0 900 28" className="w-full h-7 overflow-visible" fill="none">
                  <path
                    d="M 20 14 L 880 14"
                    stroke="var(--hairline-default)"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                  />
                  <path
                    className="roadmap-scroll-line"
                    d="M 20 14 L 880 14"
                    stroke="var(--folder-sky-solid)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {[20, 306, 593, 880].map((cx) => (
                    <circle
                      key={cx}
                      cx={cx}
                      cy="14"
                      r="6"
                      fill="var(--ivory-paper)"
                      stroke="var(--folder-sky-solid)"
                      strokeWidth="2.5"
                    />
                  ))}
                </svg>
              </div>

              {/* Item level memakai y2k-subpanel datar di dalam window (bukan kartu-dalam-kartu) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {activeTrack.levels.map((lvl, idx) => (
                  <div
                    key={`${selectedTrackKey}-${lvl.level}`}
                    className="y2k-subpanel p-4 space-y-2"
                    style={
                      idx === 0
                        ? {
                            backgroundColor: 'var(--folder-sky)',
                            color: 'var(--folder-sky-ink)',
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{lvl.level}</span>
                      <span className="tabular-nums opacity-80">{lvl.duration}</span>
                    </div>
                    <h3 className="font-pixel text-base leading-snug m-0">{lvl.title}</h3>
                  </div>
                ))}
              </div>
            </div>
          </PixelWindow>
        </section>

        {/* SECTION 5: Validasi & Kendali Revisi */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-3">
            <SplitHeading as="h2" className="font-pixel text-2xl sm:text-3xl m-0">
              Kurang cocok dengan jadwalmu? Minta ubah sebelum mulai
            </SplitHeading>
            <p className="text-sm sm:text-base m-0" style={{ color: 'var(--graphite-secondary)' }}>
              Sebelum masuk ke materi, kamu selalu diminta memvalidasi roadmap. Tulis catatan singkat
              seperti percepatan durasi atau fokus topik tertentu, lalu roadmap versi revisi langsung
              ditampilkan sampai kamu setuju.
            </p>
          </div>

          <div className="md:col-span-6">
            <Card variant="sticky" interactive className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <StickyNoteIcon className="w-4 h-4" />
                  Contoh catatan revisi
                </span>
                <span className="opacity-75">Simulasi</span>
              </div>
              <p className="text-sm m-0 font-medium">
                "Tolong percepat Level 2 jadi lebih padat dan perbanyak latihan praktik studi kasus
                kantor."
              </p>
              <div className="flex items-center gap-2 pt-1 text-xs">
                <CheckBadgeIcon className="w-4 h-4 shrink-0" />
                <span>Roadmap diperbarui ke Versi v2 sebelum disetujui</span>
              </div>
            </Card>
          </div>
        </section>

        {/* SECTION 6: Ruang Belajar Terarah */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 order-2 md:order-1">
            <Card variant="paper" interactive className="space-y-3.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5" style={{ color: 'var(--stapler-ink)' }}>
                  <DocumentIcon className="w-4 h-4" />
                  Contoh checklist Level 1
                </span>
                <span className="tabular-nums" style={{ color: 'var(--folder-sky-ink)' }}>
                  3 / 4 selesai
                </span>
              </div>
              <div className="y2k-progress-track">
                <div className="y2k-progress-fill" style={{ transform: 'scaleX(0.75)' }} />
              </div>
              <ul className="space-y-2 text-sm list-none p-0 m-0" style={{ color: 'var(--graphite-secondary)' }}>
                <li>✓ Artikel ringkas konsep inti (10 menit)</li>
                <li>✓ Video praktik langkah demi langkah (12 menit)</li>
                <li>✓ Latihan mandiri tugas kantor (25 menit)</li>
                <li style={{ color: 'var(--stapler-ink)', fontWeight: 600 }}>
                  Kuis singkat evaluasi level (5 menit)
                </li>
              </ul>
            </Card>
          </div>

          <div className="md:col-span-7 order-1 md:order-2 space-y-3">
            <SplitHeading as="h2" className="font-pixel text-2xl sm:text-3xl m-0">
              Materi ringkas, checklist progres, dan arahan harian
            </SplitHeading>
            <p className="text-sm sm:text-base m-0" style={{ color: 'var(--graphite-secondary)' }}>
              Setiap level berisi artikel, video praktik, latihan mandiri, dan kuis singkat. Tandai
              selesai satu per satu sambil melihat arahan langkah berikutnya dari Koko AI.
            </p>
          </div>
        </section>

        {/* SECTION 7: Uji Kompetensi & Pengulangan Terarah */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-3">
            <SplitHeading as="h2" className="font-pixel text-2xl sm:text-3xl m-0">
              Uji kompetensi memastikan kamu siap sebelum melamar
            </SplitHeading>
            <p className="text-sm sm:text-base m-0" style={{ color: 'var(--graphite-secondary)' }}>
              Setelah belajar, selesaikan kuis penilaian singkat. Jika skor mencapai 70% atau lebih,
              daftar lowongan kerja mitra langsung terbuka. Jika belum lulus, kamu diarahkan mengulang
              level materi yang spesifik.
            </p>
          </div>

          <div className="md:col-span-5">
            <Card variant="mint" interactive className="flex items-center gap-4">
              <Mascot mood="cheering" size={72} />
              <div className="space-y-1">
                <div className="text-xs font-semibold" style={{ color: 'var(--stamp-mint-ink)' }}>
                  Contoh hasil evaluasi
                </div>
                <div className="font-pixel text-3xl tabular-nums" style={{ color: 'var(--stamp-mint-ink)' }}>
                  80%
                </div>
                <div className="text-sm font-semibold" style={{ color: 'var(--stamp-mint-ink)' }}>
                  Lulus Uji Kesiapan Kerja
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* SECTION 8: Mitra Lowongan & Aksi Akhir */}
        <section id="lowongan">
          <PixelWindow
            title="penyaluran_lowongan_mitra.app"
            tone="blue"
            icon={<BriefcaseIcon className="w-4 h-4" />}
            statusLeft="Akses gratis dengan akun demo atau pendaftaran baru"
            statusRight="6 Tahap Lengkap"
            bodyClassName="p-5 sm:p-7"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-3">
                <SplitHeading as="h2" className="font-pixel text-2xl sm:text-3xl m-0">
                  Siap menyusun peta kariermu hari ini?
                </SplitHeading>
                <p className="text-sm sm:text-base m-0" style={{ color: 'var(--graphite-secondary)' }}>
                  Daftar gratis dalam hitungan detik atau langsung masuk dengan akun demo untuk
                  mencoba alur lengkap dari survei AI sampai rekomendasi lowongan mitra.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link to="/register">
                    <Button variant="primary" size="lg">Buat Akun Gratis</Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="ghost" size="lg">Masuk Akun Demo</Button>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="y2k-subpanel p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <Badge tone="mint" className="tabular-nums">
                      Cocok {activeTrack.sampleJob.match}%
                    </Badge>
                    <span style={{ color: 'var(--pencil-tertiary)' }}>Contoh lowongan</span>
                  </div>
                  <h3 className="font-pixel text-lg m-0">{activeTrack.sampleJob.title}</h3>
                  <div className="text-sm font-semibold" style={{ color: 'var(--folder-sky-ink)' }}>
                    {activeTrack.sampleJob.vendor}
                  </div>
                  <div className="text-xs space-y-0.5 tabular-nums" style={{ color: 'var(--graphite-secondary)' }}>
                    <div>{activeTrack.sampleJob.location}</div>
                    <div>{activeTrack.sampleJob.salary}</div>
                  </div>
                </div>
              </div>
            </div>
          </PixelWindow>
        </section>
      </main>

        <footer
          style={{
            borderTop: '1px solid var(--hairline-default)',
            backgroundColor: 'var(--ivory-paper)',
            color: 'var(--pencil-tertiary)',
          }}
          className="py-5 px-4 text-center text-xs"
        >
          SDM Roadmap © {new Date().getFullYear()} — Peta Belajar & Penyaluran Talenta Siap Kerja (Data Simulasi)
        </footer>
      </div>
    </div>
  );
}
