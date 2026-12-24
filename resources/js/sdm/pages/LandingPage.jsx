import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import PixelWindow from "../components/PixelWindow";
import Button from "../components/Button";
import Card from "../components/Card";
import Badge from "../components/Badge";
import GoogleButton from "../components/GoogleButton";
import Mascot from "../components/Mascot";
import SplitHeading from "../components/SplitHeading";
import PublicHeader from "../components/PublicHeader";
import MascotIntroModal from "../components/MascotIntroModal";
import { useApp } from "../context/AppContext";
import {
    ComputerIcon,
    FolderIcon,
    DocumentIcon,
    BriefcaseIcon,
    StickyNoteIcon,
    CheckBadgeIcon,
} from "../components/OfficeIcons";

gsap.registerPlugin(ScrollTrigger);

const TRACK_PREVIEWS = {
    web: {
        label: "Web & Aplikasi Digital",
        role: "Junior Front-End Web Developer",
        hours: "6–10 jam / minggu",
        levels: [
            {
                level: "Level 1",
                title: "Fondasi HTML5, CSS & Etika Kerja Digital",
                duration: "2 minggu",
            },
            { level: "Level 2", title: "Layout Responsif & Flexbox / Grid", duration: "2 minggu" },
            { level: "Level 3", title: "JavaScript Dasar & Interaksi UI", duration: "3 minggu" },
            { level: "Level 4", title: "React, Komponen & Git Dasar", duration: "3 minggu" },
            {
                level: "Level 5",
                title: "Proyek Mini, Uji Kesiapan & Interview",
                duration: "2 minggu",
            },
        ],
        sampleJob: {
            title: "Junior Front-End Web Developer",
            vendor: "PT Karya Digital Nusantara",
            location: "Jakarta Selatan (Hybrid)",
            salary: "Rp 4.500.000 – Rp 6.000.000",
            match: 94,
        },
    },
    admin: {
        label: "Administrasi Kantor & Data",
        role: "Staff Administrasi & Data Entry",
        hours: "6–10 jam / minggu",
        levels: [
            {
                level: "Level 1",
                title: "Korespondensi & Pengarsipan Digital",
                duration: "2 minggu",
            },
            { level: "Level 2", title: "Spreadsheet Dasar & Kerapian Data", duration: "2 minggu" },
            { level: "Level 3", title: "Rumus IF, XLOOKUP & Pivot Table", duration: "2 minggu" },
            {
                level: "Level 4",
                title: "Notulensi, Jadwal & Email Profesional",
                duration: "2 minggu",
            },
            { level: "Level 5", title: "Simulasi Input Cepat & Wawancara", duration: "1 minggu" },
        ],
        sampleJob: {
            title: "Staff Administrasi & Data Entry",
            vendor: "CV Harmoni Solusi Kantor",
            location: "Bandung (WFO)",
            salary: "Rp 3.800.000 – Rp 4.800.000",
            match: 91,
        },
    },
    design: {
        label: "Desain Grafis & Konten",
        role: "Junior Social Media & Visual Designer",
        hours: "6–10 jam / minggu",
        levels: [
            { level: "Level 1", title: "Tipografi, Hierarki & Palet Warna", duration: "2 minggu" },
            { level: "Level 2", title: "Canva & Figma untuk Aset Kantor", duration: "2 minggu" },
            {
                level: "Level 3",
                title: "Konten Carousel & Copywriting Singkat",
                duration: "2 minggu",
            },
            {
                level: "Level 4",
                title: "Simulasi Brief Klien & Revisi Karya",
                duration: "2 minggu",
            },
            { level: "Level 5", title: "Kurasi Karya & Pitching Siap Kerja", duration: "1 minggu" },
        ],
        sampleJob: {
            title: "Junior Social Media & Visual Designer",
            vendor: "Studio Pastel Kreatif",
            location: "Remote (Seluruh Indonesia)",
            salary: "Rp 4.000.000 – Rp 5.200.000",
            match: 89,
        },
    },
};

const LANDING_INTRO_STEPS = [
    {
        mood: "greeting",
        heading: "Halo, aku Koko dari Naikelas",
        text: "Selamat datang di meja kerja karier digital. Naikelas membantu siswa SMK/SMA, fresh graduate, dan pencari kerja menyiapkan kompetensi yang benar-benar dibutuhkan dunia kerja.",
    },
    {
        mood: "thinking",
        heading: "Alur 7 tahap yang terukur",
        text: "Dimulai dari survei kemampuan bersama AI, roadmap 5 level yang bisa kamu setujui atau revisi, materi berurutan, lalu uji kompetensi minimal 70%.",
    },
    {
        mood: "cheering",
        heading: "Dari belajar hingga ke vendor lowongan",
        text: "Setelah lulus uji, kamu bebas memilih bikin portofolio, memperdalam materi, pindah bidang, atau langsung melihat lowongan kerja dari vendor contoh.",
    },
];

export default function LandingPage() {
    const { user, progress, markIntroSeen } = useApp();
    const [selectedTrackKey, setSelectedTrackKey] = useState("web");
    const [showIntro, setShowIntro] = useState(() => !user && !progress.seenIntros?.landing);
    const activeTrack = TRACK_PREVIEWS[selectedTrackKey];
    const routeSectionRef = useRef(null);

    const handleCloseIntro = () => {
        setShowIntro(false);
        markIntroSeen("landing");
    };

    // Momen scroll utama di beranda (GSAP + ScrollTrigger):
    // Garis jalur roadmap 5 level tergambar mengikuti scroll.
    useGSAP(
        () => {
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const line = routeSectionRef.current?.querySelector(".roadmap-scroll-line");
            if (!line || reduced) return;

            const length = line.getTotalLength();
            gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });

            gsap.to(line, {
                strokeDashoffset: 0,
                ease: "none",
                scrollTrigger: {
                    trigger: routeSectionRef.current,
                    start: "top 78%",
                    end: "bottom 60%",
                    scrub: 0.6,
                },
            });
        },
        { scope: routeSectionRef, dependencies: [selectedTrackKey] },
    );

    useEffect(() => {
        const timer = setTimeout(() => ScrollTrigger.refresh(), 90);
        return () => clearTimeout(timer);
    }, [selectedTrackKey]);

    return (
        <div className="min-h-screen flex flex-col">
            {/* Intro Momen 1: Pertama kali masuk ke website (sebelum login) */}
            <MascotIntroModal
                open={showIntro}
                title="koko_pengantar_naikelas.exe"
                steps={LANDING_INTRO_STEPS}
                onClose={handleCloseIntro}
                finalLabel="Jelajahi Website"
            />

            {/* Header publik: Logo, Beranda, Tentang, Cara Kerja, tombol Masuk. Tanpa sidebar. */}
            <PublicHeader />

            <div className="flex-1 min-w-0 flex flex-col">
                <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16 sm:space-y-24">
                    {/* SECTION 1: Beranda / Hero Opening */}
                    <section
                        id="hero-section"
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center scroll-mt-24"
                    >
                        <div className="lg:col-span-7 space-y-5">
                            <SplitHeading
                                as="h1"
                                immediate
                                className="font-pixel text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] m-0"
                            >
                                Dari bingung mulai belajar sampai siap melamar kerja
                            </SplitHeading>

                            <p
                                className="text-base sm:text-lg m-0 max-w-xl"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                Naikelas memandu siswa SMK/SMA, fresh graduate, dan pencari kerja
                                melalui survei AI, roadmap 5 level, latihan terarah, dan penyaluran
                                ke lowongan kerja yang sesuai skill.
                            </p>

                            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                                <GoogleButton label="Masuk dengan Google" fullWidth={false} />
                                <Link to="/register" className="inline-flex">
                                    <Button
                                        variant="primary"
                                        size="md"
                                        className="min-h-[44px] w-full sm:w-auto"
                                    >
                                        Mulai Survei / Daftar
                                    </Button>
                                </Link>
                            </div>

                            <div className="pt-0.5">
                                <button
                                    type="button"
                                    onClick={() => setShowIntro(true)}
                                    className="text-xs sm:text-sm font-semibold underline cursor-pointer bg-transparent border-0 p-0"
                                    style={{ color: "var(--cobalt-ink)" }}
                                >
                                    Lihat penjelasan Koko lagi
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-5">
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
                                statusRight="Siap Pakai"
                                bodyClassName="p-5 sm:p-6"
                            >
                                <div className="flex flex-col items-center text-center space-y-3">
                                    <Mascot mood="greeting" size={112} />
                                    <div
                                        className="font-pixel text-2xl leading-tight"
                                        style={{ color: "var(--stapler-ink)" }}
                                    >
                                        Koko AI, asisten karier kantor
                                    </div>
                                    <p
                                        className="text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Jawab survei singkat, setujui atau revisi roadmap 5 level,
                                        lalu belajar lewat ruang kantor interaktif sampai siap
                                        kerja.
                                    </p>
                                </div>
                            </PixelWindow>
                        </div>
                    </section>

                    {/* SECTION 2: Tentang & Perbandingan Masalah */}
                    <section
                        id="tentang"
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start scroll-mt-24 py-2"
                    >
                        <div className="lg:col-span-5 space-y-3">
                            <SplitHeading as="h2" className="font-pixel text-3xl sm:text-4xl m-0">
                                Belajar keras saja tidak cukup kalau arahnya belum jelas
                            </SplitHeading>
                            <p
                                className="text-sm sm:text-base m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                Banyak pencari kerja pemula menghabiskan waktu menonton materi acak
                                tanpa tahu skill mana yang benar-benar diuji saat melamar kerja.
                            </p>
                        </div>

                        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Card
                                variant="cream"
                                interactive
                                staggerIndex={0}
                                className="space-y-2.5"
                            >
                                <h3 className="font-pixel text-xl m-0">Belajar Tanpa Peta</h3>
                                <ul
                                    className="space-y-2 text-sm m-0 pl-5"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    <li>Materi loncat-loncat tanpa urutan level</li>
                                    <li>Tidak ada tolok ukur apakah sudah siap kerja</li>
                                    <li>Sulit memilah lowongan yang ramah pemula</li>
                                </ul>
                            </Card>

                            <Card
                                variant="blue"
                                interactive
                                staggerIndex={1}
                                className="space-y-2.5"
                            >
                                <h3 className="font-pixel text-xl m-0">Dengan Naikelas</h3>
                                <ul
                                    className="space-y-2 text-sm m-0 pl-5"
                                    style={{ color: "var(--stapler-ink)" }}
                                >
                                    <li>Jalur 5 level disusun dari skill dan jam belajarmu</li>
                                    <li>Materi, latihan, dan uji kompetensi minimal 70%</li>
                                    <li>Rekomendasi lowongan lengkap dengan nama vendor</li>
                                </ul>
                            </Card>
                        </div>
                    </section>

                    {/* SECTION 3: Cara Kerja — Simulasi Pilihan Bidang */}
                    <section id="cara-kerja" className="space-y-6 scroll-mt-24">
                        <div className="max-w-2xl space-y-2">
                            <SplitHeading as="h2" className="font-pixel text-3xl sm:text-4xl m-0">
                                Pilih minat kerjamu dan lihat contoh peta 5 levelnya
                            </SplitHeading>
                            <p
                                className="text-sm sm:text-base m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                Seluruh jalur di bawah ini adalah data contoh. Pilih bidang untuk
                                melihat pratinjau 5 level belajar dan contoh lowongan yang relevan.
                            </p>
                        </div>

                        <div
                            className="flex flex-wrap gap-2.5"
                            role="group"
                            aria-label="Pilih contoh bidang karier"
                        >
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

                        {/* Jalur Roadmap 5 Level (GSAP ScrollTrigger line) */}
                        <div ref={routeSectionRef}>
                            <div className="pl-3">
                                <span className="y2k-folder-tab">
                                    <FolderIcon className="w-3.5 h-3.5" />
                                    Contoh Jalur 5 Level
                                </span>
                            </div>
                            <PixelWindow
                                title={`contoh_roadmap_${selectedTrackKey}.dir`}
                                tone="mint"
                                icon={<FolderIcon className="w-4 h-4" />}
                                rightSlot={<Badge tone="neutral">Contoh</Badge>}
                                statusLeft={`Target contoh: ${activeTrack.role}`}
                                statusRight={`Estimasi ${activeTrack.hours}`}
                                bodyClassName="p-5 sm:p-6"
                            >
                                <div className="space-y-5">
                                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                                        <div>
                                            <h3 className="font-pixel text-2xl m-0">
                                                {activeTrack.role}
                                            </h3>
                                            <p
                                                className="text-sm m-0 mt-1"
                                                style={{ color: "var(--graphite-secondary)" }}
                                            >
                                                Gulir halaman untuk melihat garis jalur yang
                                                menghubungkan Level 1 sampai Level 5.
                                            </p>
                                        </div>
                                        <span
                                            className="text-sm font-semibold tabular-nums"
                                            style={{ color: "var(--stamp-mint-ink)" }}
                                        >
                                            5 Level Terstruktur
                                        </span>
                                    </div>

                                    {/* Garis jalur SVG (GSAP ScrollTrigger) */}
                                    <div className="hidden lg:block px-6" aria-hidden="true">
                                        <svg
                                            viewBox="0 0 1000 28"
                                            className="w-full h-7 overflow-visible"
                                            fill="none"
                                        >
                                            <path
                                                d="M 20 14 L 980 14"
                                                stroke="var(--hairline-default)"
                                                strokeWidth="2.5"
                                                strokeDasharray="6 6"
                                            />
                                            <path
                                                className="roadmap-scroll-line"
                                                d="M 20 14 L 980 14"
                                                stroke="var(--cobalt-primary)"
                                                strokeWidth="3.5"
                                                strokeLinecap="round"
                                            />
                                            {[20, 260, 500, 740, 980].map((cx) => (
                                                <circle
                                                    key={cx}
                                                    cx={cx}
                                                    cy="14"
                                                    r="6"
                                                    fill="var(--ivory-paper)"
                                                    stroke="var(--cobalt-primary)"
                                                    strokeWidth="2.5"
                                                />
                                            ))}
                                        </svg>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                                        {activeTrack.levels.map((lvl, idx) => (
                                            <div
                                                key={`${selectedTrackKey}-${lvl.level}`}
                                                className="y2k-subpanel p-3.5 space-y-1.5"
                                                style={
                                                    idx === 0
                                                        ? {
                                                              backgroundColor: "var(--cobalt-tint)",
                                                              color: "var(--cobalt-ink)",
                                                          }
                                                        : undefined
                                                }
                                            >
                                                <div className="flex items-center justify-between text-xs font-semibold">
                                                    <span>{lvl.level}</span>
                                                    <span className="tabular-nums opacity-80">
                                                        {lvl.duration}
                                                    </span>
                                                </div>
                                                <h4 className="font-pixel text-base leading-snug m-0">
                                                    {lvl.title}
                                                </h4>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </PixelWindow>
                        </div>
                    </section>

                    {/* SECTION 4: Validasi Stempel & Kendali Revisi */}
                    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-6 space-y-3">
                            <SplitHeading as="h2" className="font-pixel text-3xl sm:text-4xl m-0">
                                Kurang cocok dengan jadwalmu? Beri cap REVISI sebelum mulai
                            </SplitHeading>
                            <p
                                className="text-sm sm:text-base m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                Sebelum masuk ke materi, kamu selalu memeriksa roadmap. Setujui
                                dengan cap SETUJU, atau minta ubah lewat cap REVISI untuk melihat
                                dampak waktunya terlebih dahulu.
                            </p>
                        </div>

                        <div className="lg:col-span-6">
                            <Card variant="sticky" interactive className="space-y-3">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="flex items-center gap-1.5">
                                        <StickyNoteIcon className="w-4 h-4" />
                                        Contoh catatan revisi
                                    </span>
                                    <span className="opacity-75">Contoh</span>
                                </div>
                                <p className="text-sm m-0 font-medium">
                                    "Tolong percepat Level 2 jadi lebih padat dan perbanyak latihan
                                    praktik studi kasus kantor."
                                </p>
                                <div className="flex items-center gap-2 pt-1 text-xs">
                                    <CheckBadgeIcon className="w-4 h-4 shrink-0" />
                                    <span>
                                        Roadmap diperbarui ke Versi v2 sebelum kamu memberi cap
                                        SETUJU
                                    </span>
                                </div>
                            </Card>
                        </div>
                    </section>

                    {/* SECTION 5: Ruang Kantor Interaktif & Uji Kompetensi */}
                    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                        <Card
                            variant="paper"
                            interactive
                            staggerIndex={0}
                            className="lg:col-span-7 space-y-3.5 flex flex-col justify-between"
                        >
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span
                                        className="flex items-center gap-1.5"
                                        style={{ color: "var(--stapler-ink)" }}
                                    >
                                        <DocumentIcon className="w-4 h-4" />
                                        Contoh checklist Level 1 (Ruang Kantor)
                                    </span>
                                    <span
                                        className="tabular-nums"
                                        style={{ color: "var(--cobalt-ink)" }}
                                    >
                                        3 / 4 selesai
                                    </span>
                                </div>
                                <div className="y2k-progress-track">
                                    <div
                                        className="y2k-progress-fill"
                                        style={{ transform: "scaleX(0.75)" }}
                                    />
                                </div>
                                <ul
                                    className="space-y-1.5 text-sm list-none p-0 m-0 pt-1"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    <li>✓ Artikel ringkas konsep inti (10 menit)</li>
                                    <li>✓ Video praktik langkah demi langkah (12 menit)</li>
                                    <li>✓ Latihan mandiri tugas kantor (25 menit)</li>
                                    <li style={{ color: "var(--stapler-ink)", fontWeight: 600 }}>
                                        Kuis singkat evaluasi level (5 menit)
                                    </li>
                                </ul>
                            </div>
                            <p
                                className="text-xs m-0 pt-2"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                Di desktop, semua menu diakses dari ruang kantor interaktif; di HP
                                otomatis berubah jadi kartu rapi.
                            </p>
                        </Card>

                        <Card
                            variant="mint"
                            interactive
                            staggerIndex={1}
                            className="lg:col-span-5 flex flex-col justify-center gap-4"
                        >
                            <div className="flex items-center gap-4">
                                <Mascot mood="cheering" size={76} />
                                <div className="space-y-1">
                                    <div
                                        className="text-xs font-semibold"
                                        style={{ color: "var(--stamp-mint-ink)" }}
                                    >
                                        Contoh hasil uji kompetensi
                                    </div>
                                    <div
                                        className="font-pixel text-4xl tabular-nums"
                                        style={{ color: "var(--stamp-mint-ink)" }}
                                    >
                                        80%
                                    </div>
                                    <div
                                        className="text-sm font-semibold"
                                        style={{ color: "var(--stamp-mint-ink)" }}
                                    >
                                        Lulus (syarat minimal 70%)
                                    </div>
                                </div>
                            </div>
                            <p
                                className="text-xs sm:text-sm m-0"
                                style={{ color: "var(--stamp-mint-ink)" }}
                            >
                                Portofolio baru terbuka setelah seluruh 5 level dan uji kompetensi
                                lulus. Daftar lowongan langsung terbuka tanpa wajib portofolio.
                            </p>
                        </Card>
                    </section>

                    {/* SECTION 6: Mitra Lowongan & Aksi Akhir */}
                    <section id="lowongan" className="scroll-mt-24">
                        <PixelWindow
                            title="penyaluran_lowongan_vendor.app"
                            tone="blue"
                            icon={<BriefcaseIcon className="w-4 h-4" />}
                            statusLeft="Akses gratis dengan Google atau pendaftaran baru"
                            statusRight="7 Tahap Terarah"
                            bodyClassName="p-5 sm:p-7"
                        >
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                                <div className="lg:col-span-7 space-y-3">
                                    <SplitHeading
                                        as="h2"
                                        className="font-pixel text-3xl sm:text-4xl m-0"
                                    >
                                        Siap menyusun peta kariermu hari ini?
                                    </SplitHeading>
                                    <p
                                        className="text-sm sm:text-base m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Masuk lewat tombol Google atau buat akun baru untuk mencoba
                                        alur lengkap 7 tahap dari survei AI sampai lowongan vendor.
                                    </p>
                                    <div className="flex flex-wrap items-center gap-3 pt-2">
                                        <GoogleButton
                                            label="Masuk dengan Google"
                                            fullWidth={false}
                                        />
                                        <Link to="/register">
                                            <Button
                                                variant="primary"
                                                size="md"
                                                className="min-h-[44px]"
                                            >
                                                Buat Akun Gratis
                                            </Button>
                                        </Link>
                                    </div>
                                </div>

                                <div className="lg:col-span-5">
                                    <div className="y2k-subpanel p-4 space-y-2.5">
                                        <div className="flex items-center justify-between text-xs font-semibold">
                                            <Badge tone="mint" className="tabular-nums">
                                                Cocok {activeTrack.sampleJob.match}%
                                            </Badge>
                                            <span style={{ color: "var(--pencil-tertiary)" }}>
                                                Data contoh
                                            </span>
                                        </div>
                                        <h3 className="font-pixel text-xl m-0">
                                            {activeTrack.sampleJob.title}
                                        </h3>
                                        <div
                                            className="text-sm font-semibold"
                                            style={{ color: "var(--cobalt-ink)" }}
                                        >
                                            {activeTrack.sampleJob.vendor}
                                        </div>
                                        <div
                                            className="text-xs space-y-0.5 tabular-nums"
                                            style={{ color: "var(--graphite-secondary)" }}
                                        >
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
                        borderTop: "1px solid var(--hairline-default)",
                        backgroundColor: "var(--ivory-paper)",
                        color: "var(--pencil-tertiary)",
                    }}
                    className="py-5 px-4 text-center text-xs"
                >
                    Naikelas © {new Date().getFullYear()} — Peta Belajar & Penyaluran Talenta Siap
                    Kerja (Data Contoh)
                </footer>
            </div>
        </div>
    );
}
