import React, { useEffect, useMemo, useRef, useState } from 'react';
import Button from './Button';
import Badge from './Badge';
import PixelWindow from './PixelWindow';

/**
 * Pemetaan ekspresi Sky (ditentukan oleh AI, diubah oleh React memakai aset Sky yang sudah ada):
 * - netral                 -> sky_diem_netral.png (mulut tertutup) / sky_buka_lebar.png (mulut terbuka saat bicara)
 * - menjelaskan / menunjuk -> sky_buka.png
 * - berpikir               -> sky_bingung.png
 * - senang / semangat      -> sky_senang.png
 * - menyemangati / ide     -> sky_dapetide.png
 * - kedip                  -> sky_tutup.png
 */
const SKY_EXPRESSION_MAP = {
  netral: '/maskot/sky_diem_netral.png',
  menjelaskan: '/maskot/sky_buka.png',
  menunjuk: '/maskot/sky_buka.png',
  berpikir: '/maskot/sky_bingung.png',
  senang: '/maskot/sky_senang.png',
  semangat: '/maskot/sky_senang.png',
  menyemangati: '/maskot/sky_dapetide.png',
  ide: '/maskot/sky_dapetide.png',
};

const SKY_NETRAL_OPEN = '/maskot/sky_buka_lebar.png';
const SKY_BLINK = '/maskot/sky_tutup.png';
const WHITEBOARD_BG = '/bg/papan-tulis.jpg';

const ALL_PRELOAD_STATIC = Array.from(
  new Set([
    ...Object.values(SKY_EXPRESSION_MAP),
    SKY_NETRAL_OPEN,
    SKY_BLINK,
    WHITEBOARD_BG,
  ])
);

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

const LANG_EXT = {
  html: 'index.html',
  css: 'style.css',
  javascript: 'script.js',
  js: 'script.js',
  jsx: 'App.jsx',
  php: 'contoh.php',
  python: 'main.py',
  py: 'main.py',
  sql: 'query.sql',
  bash: 'terminal.sh',
  sh: 'terminal.sh',
  json: 'data.json',
};

function formatMinutesLabel(segments) {
  const totalWords = segments.reduce((sum, seg) => {
    const txt = (seg.narration_text || seg.naskah_narasi || '').trim();
    if (!txt) return sum;
    return sum + txt.split(/\s+/).length;
  }, 0);
  if (totalWords === 0) return '';
  const mins = Math.max(1, Math.round(totalWords / 140));
  return `±${mins} menit`;
}

/**
 * Jendela Editor Kode (GUI) bergaya Y2K Pixel Office.
 * Menampilkan contoh kode langsung dari teks materi (HTML/CSS/JS/PHP/Python/SQL/dll.)
 * sehingga tajam, mudah dibaca, bisa disalin, dan tidak perlu digambar oleh FLUX.
 */
function CodeEditorGui({ code, language = 'text' }) {
  const [copied, setCopied] = useState(false);
  const langKey = (language || 'text').toLowerCase();
  const fileLabel = LANG_EXT[langKey] || `contoh.${langKey}`;
  const lines = useMemo(() => String(code || '').replace(/\r\n/g, '\n').split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan jika izin clipboard ditolak
    }
  };

  return (
    <div
      className="w-full rounded-[8px] overflow-hidden border-2 flex flex-col"
      style={{
        backgroundColor: '#1B1823',
        borderColor: 'var(--pixel-border, #3A2F27)',
        boxShadow: '2px 3px 0 rgba(36, 29, 24, 0.28)',
      }}
    >
      {/* Title Bar Editor */}
      <div
        className="flex items-center justify-between gap-2 px-3 py-2 border-b"
        style={{
          backgroundColor: '#2B2638',
          borderColor: 'rgba(255, 255, 255, 0.12)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B8B]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFE14D]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#14B87A]" />
          </span>
          <span className="font-mono text-xs font-semibold text-[#FAF6E8] truncate">
            {fileLabel}
          </span>
          <span className="text-[11px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-[#C8F8E2] font-mono">
            {langKey}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="px-2.5 py-1 min-h-[36px] rounded-[5px] text-xs font-semibold cursor-pointer border transition-colors"
          style={{
            backgroundColor: copied ? '#14B87A' : 'rgba(255, 255, 255, 0.1)',
            color: copied ? '#062B1C' : '#FAF6E8',
            borderColor: 'rgba(255, 255, 255, 0.2)',
          }}
        >
          {copied ? 'Tersalin!' : 'Salin Kode'}
        </button>
      </div>

      {/* Isi Kode dengan Nomor Baris */}
      <div
        className="overflow-x-auto overflow-y-auto max-h-[260px] sm:max-h-[300px] p-3 font-mono text-xs sm:text-[13px] leading-relaxed"
        data-lenis-prevent
      >
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td
                  className="select-none text-right pr-3 align-top tabular-nums"
                  style={{ color: 'rgba(250, 246, 232, 0.38)', width: '2.2rem' }}
                >
                  {idx + 1}
                </td>
                <td className="whitespace-pre text-[#FAF6E8] align-top">
                  {line === '' ? ' ' : line}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Pemutar Video Pembelajaran Sky (Y2K Soft Pixel Office).
 * - Latar foto papan tulis pixel (/bg/papan-tulis.jpg).
 * - Desktop: Sky di kiri depan papan tulis (tinggi seragam & kaki sejajar), ilustrasi FLUX ATAU jendela editor kode GUI di papan tulis kanan.
 * - HP: materi di papan tulis atas, Sky lebih kecil di bawah, tombol kontrol >= 44px mudah dijangkau.
 */
export default function VideoMaterialPlayer({ material }) {
  const segments = useMemo(
    () => (Array.isArray(material?.segments) ? material.segments : []),
    [material]
  );

  const audioRef = useRef(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [audioProgress, setAudioProgress] = useState(0);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [bobUp, setBobUp] = useState(false);
  const [preloaded, setPreloaded] = useState(false);
  const [audioError, setAudioError] = useState('');

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const currentSegment = segments[currentIdx] || null;
  const rawExp = (currentSegment?.expression || currentSegment?.ekspresi || 'menjelaskan').toLowerCase();
  const currentExpression = SKY_EXPRESSION_MAP[rawExp] ? rawExp : 'netral';

  const estDuration = useMemo(() => formatMinutesLabel(segments), [segments]);

  useEffect(() => {
    setCurrentIdx(0);
    setIsPlaying(false);
    setAudioProgress(0);
    setAudioError('');
  }, [material?.id]);

  // Preload semua gambar Sky, papan tulis, dan ilustrasi FLUX unik sebelum diputar
  useEffect(() => {
    let active = true;
    setPreloaded(false);
    const urls = Array.from(
      new Set([
        ...ALL_PRELOAD_STATIC,
        ...segments.map((s) => s.image_url).filter(Boolean),
      ])
    );

    if (urls.length === 0) {
      setPreloaded(true);
      return undefined;
    }

    let loaded = 0;
    const doneOne = () => {
      loaded += 1;
      if (active && loaded >= urls.length) {
        setPreloaded(true);
      }
    };

    urls.forEach((src) => {
      const img = new Image();
      img.onload = doneOne;
      img.onerror = doneOne;
      img.src = src;
    });

    return () => {
      active = false;
    };
  }, [segments]);

  // Sinkronisasi audio & kecepatan putar
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSegment?.audio_url) return;

    audio.playbackRate = speed;

    if (isPlaying) {
      audio
        .play()
        .then(() => setAudioError(''))
        .catch(() => {
          setIsPlaying(false);
          setAudioError('Klik tombol Putar untuk memulai suara pembelajaran.');
        });
    } else {
      audio.pause();
    }
  }, [currentIdx, currentSegment?.audio_url, isPlaying, speed]);

  // Animasi mulut (untuk netral) selama audio berjalan
  useEffect(() => {
    if (!isPlaying || reducedMotion || currentExpression !== 'netral') {
      setMouthOpen(false);
      return undefined;
    }
    const timer = setInterval(() => {
      setMouthOpen((prev) => !prev);
    }, 170);
    return () => clearInterval(timer);
  }, [isPlaying, reducedMotion, currentExpression]);

  // Gerak badan halus naik-turun selama audio berjalan untuk ekspresi selain netral
  useEffect(() => {
    if (!isPlaying || reducedMotion || currentExpression === 'netral') {
      setBobUp(false);
      return undefined;
    }
    const timer = setInterval(() => {
      setBobUp((prev) => !prev);
    }, 480);
    return () => clearInterval(timer);
  }, [isPlaying, reducedMotion, currentExpression]);

  // Kedip berkala
  useEffect(() => {
    if (reducedMotion) return undefined;
    let closeTimer;
    const interval = setInterval(() => {
      setIsBlinking(true);
      closeTimer = setTimeout(() => setIsBlinking(false), 160);
    }, 3400);

    return () => {
      clearInterval(interval);
      clearTimeout(closeTimer);
    };
  }, [reducedMotion]);

  const activeSkySrc = useMemo(() => {
    if (currentExpression === 'netral') {
      if (isBlinking && !isPlaying) return SKY_BLINK;
      if (isPlaying && !reducedMotion && mouthOpen) return SKY_NETRAL_OPEN;
      return SKY_EXPRESSION_MAP.netral;
    }
    return SKY_EXPRESSION_MAP[currentExpression] || SKY_EXPRESSION_MAP.netral;
  }, [currentExpression, isBlinking, isPlaying, mouthOpen, reducedMotion]);

  const handleTogglePlay = () => {
    if (!currentSegment?.audio_url) return;
    setIsPlaying((prev) => !prev);
  };

  const handleReplay = () => {
    setCurrentIdx(0);
    setAudioProgress(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(true);
  };

  const handleSelectSegment = (idx) => {
    if (idx < 0 || idx >= segments.length) return;
    setCurrentIdx(idx);
    setAudioProgress(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio || !audio.duration || Number.isNaN(audio.duration)) return;
    setAudioProgress(Math.min(1, audio.currentTime / audio.duration));
  };

  const handleEnded = () => {
    if (currentIdx + 1 < segments.length) {
      setCurrentIdx((prev) => prev + 1);
      setAudioProgress(0);
    } else {
      setIsPlaying(false);
      setAudioProgress(1);
    }
  };

  const overallPercent = segments.length
    ? Math.round(((currentIdx + audioProgress) / segments.length) * 100)
    : 0;

  if (!material || segments.length === 0) {
    return (
      <div className="y2k-panel p-6 text-center text-sm" style={{ color: 'var(--graphite-secondary)' }}>
        Belum ada segmen video yang siap diputar.
      </div>
    );
  }

  const segTitle = currentSegment?.title || currentSegment?.judul || `Bagian ${currentIdx + 1}`;
  const segScreenText = currentSegment?.screen_text || currentSegment?.teks_layar || '';
  const segSubtitle = currentSegment?.narration_text || currentSegment?.naskah_narasi || '';
  const segChapter = currentSegment?.chapter_index || null;
  const segCode = currentSegment?.code_snippet || currentSegment?.contoh_kode || '';
  const segLang = currentSegment?.code_language || currentSegment?.bahasa_kode || 'text';
  const isCodeVisual = (currentSegment?.visual_type === 'code' || !currentSegment?.image_url) && Boolean(segCode);

  return (
    <PixelWindow
      title={`pemutar_sky.exe — ${material.title}`}
      tone="blue"
      rightSlot={
        <div className="flex items-center gap-1.5">
          {estDuration && <Badge tone="mint">{estDuration}</Badge>}
          <Badge tone="neutral" className="tabular-nums">
            Segmen {currentIdx + 1} / {segments.length}
          </Badge>
        </div>
      }
      statusLeft={preloaded ? 'Aset Sky & ilustrasi siap diputar' : 'Memuat gambar pembelajaran...'}
      statusRight={`Kecepatan ${speed}x • ${overallPercent}%`}
      bodyClassName="p-4 sm:p-5 space-y-4"
    >
      {/* Panggung Video Pembelajaran: Background Papan Tulis Pixel */}
      <div
        className="relative rounded-[10px] overflow-hidden border-2 p-4 sm:p-6"
        style={{
          backgroundColor: '#FDF5DF',
          backgroundImage: `url('${WHITEBOARD_BG}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderColor: 'var(--pixel-border, #3A2F27)',
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* AREA PAPAN TULIS (Judul, Teks Layar, Editor Kode GUI atau Ilustrasi FLUX) */}
          <div className="order-1 lg:order-2 lg:col-span-8 space-y-3">
            <div
              className="rounded-[8px] p-3.5 sm:p-4 border-2 space-y-3"
              style={{
                backgroundColor: 'rgba(253, 245, 223, 0.94)',
                borderColor: 'rgba(139, 94, 60, 0.45)',
              }}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  {segChapter && <Badge tone="blue">Bab {segChapter}</Badge>}
                  <h3 className="font-pixel text-lg sm:text-xl m-0" style={{ color: 'var(--stapler-ink)' }}>
                    {segTitle}
                  </h3>
                </div>
                <Badge tone="butter">
                  {isCodeVisual ? 'Contoh Kode' : `Sky: ${currentExpression}`}
                </Badge>
              </div>

              {segScreenText && (
                <p
                  className="text-xs sm:text-sm font-medium leading-relaxed whitespace-pre-line m-0"
                  style={{ color: 'var(--graphite-secondary)' }}
                >
                  {segScreenText}
                </p>
              )}

              {/* Jika segmen membahas kode -> tampilkan jendela editor kode GUI (bukan FLUX!) */}
              {isCodeVisual ? (
                <CodeEditorGui code={segCode} language={segLang} />
              ) : (
                <div
                  className="w-full aspect-video rounded-[8px] overflow-hidden border-2 flex items-center justify-center"
                  style={{
                    backgroundColor: '#241D18',
                    borderColor: 'var(--pixel-border, #3A2F27)',
                  }}
                >
                  {currentSegment?.image_url ? (
                    <img
                      src={currentSegment.image_url}
                      alt={`Ilustrasi ${segTitle}`}
                      className="w-full h-full object-cover"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  ) : (
                    <span className="text-xs sm:text-sm text-[#FAF6E8]/75 px-4 text-center">
                      Ilustrasi segmen {currentIdx + 1} belum tersedia
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* MASKOT SKY DI DEPAN PAPAN TULIS — Desktop: kiri (kaki sejajar), HP: bawah lebih kecil */}
          <div className="order-2 lg:order-1 lg:col-span-4 flex items-end justify-center pt-1">
            <div className="h-36 sm:h-44 lg:h-64 w-full flex items-end justify-center overflow-visible">
              <img
                src={activeSkySrc}
                alt={`Sky sedang ${currentExpression}`}
                draggable={false}
                className="h-full w-auto max-w-full object-contain object-bottom select-none transition-transform duration-300 ease-out drop-shadow-[0_4px_0_rgba(36,29,24,0.35)]"
                style={{
                  imageRendering: 'pixelated',
                  transform: bobUp ? 'translateY(-4px)' : 'translateY(0px)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Subtitle sinkron di bagian bawah panggung */}
        <div
          className="mt-4 rounded-[8px] px-4 py-3 text-center border"
          style={{
            backgroundColor: 'rgba(36, 29, 24, 0.9)',
            borderColor: 'rgba(255, 255, 255, 0.16)',
            color: '#FAF6E8',
          }}
        >
          <p className="text-xs sm:text-sm md:text-base font-medium leading-relaxed m-0">
            {segSubtitle}
          </p>
        </div>
      </div>

      {/* Audio Element */}
      <audio
        ref={audioRef}
        src={currentSegment?.audio_url || undefined}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="auto"
      />

      {audioError && (
        <p className="text-xs m-0" style={{ color: 'var(--stamp-blush-ink)' }}>
          {audioError}
        </p>
      )}

      {/* Progress Bar per Segmen */}
      <div className="space-y-1.5">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }}
        >
          {segments.map((seg, idx) => {
            const fill =
              idx < currentIdx ? 100 : idx === currentIdx ? Math.round(audioProgress * 100) : 0;
            const isCodeSeg = seg.visual_type === 'code';
            return (
              <button
                key={seg.id || idx}
                type="button"
                onClick={() => handleSelectSegment(idx)}
                aria-label={`Loncat ke segmen ${idx + 1}${isCodeSeg ? ' (Contoh Kode)' : ''}`}
                title={`Segmen ${idx + 1}: ${seg.title || ''}${isCodeSeg ? ' [Kode]' : ''}`}
                className="h-3.5 rounded-sm overflow-hidden border cursor-pointer p-0"
                style={{
                  backgroundColor: isCodeSeg ? '#E4DEFF' : 'var(--manila-recessed)',
                  borderColor: idx === currentIdx ? 'var(--cobalt-primary)' : 'var(--hairline-strong)',
                }}
              >
                <span
                  className="block h-full transition-transform duration-150 origin-left"
                  style={{
                    backgroundColor: isCodeSeg ? '#14B87A' : 'var(--cobalt-primary)',
                    transform: `scaleX(${fill / 100})`,
                  }}
                />
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-xs tabular-nums" style={{ color: 'var(--pencil-tertiary)' }}>
          <span>Segmen {currentIdx + 1} dari {segments.length}</span>
          <span>Progres: {overallPercent}%</span>
        </div>
      </div>

      {/* Kontrol Pemutar (minimal 44px) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="md" onClick={handleTogglePlay}>
            {isPlaying ? 'Jeda' : 'Putar'}
          </Button>
          <Button variant="ghost" size="md" onClick={handleReplay}>
            Ulangi
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={currentIdx === 0}
            onClick={() => handleSelectSegment(currentIdx - 1)}
          >
            ← Sebelumnya
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={currentIdx >= segments.length - 1}
            onClick={() => handleSelectSegment(currentIdx + 1)}
          >
            Berikutnya →
          </Button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold mr-1" style={{ color: 'var(--graphite-secondary)' }}>
            Kecepatan:
          </span>
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSpeed(opt)}
              className="px-2.5 py-1.5 min-h-[44px] min-w-[44px] rounded-[6px] text-xs font-semibold border cursor-pointer tabular-nums"
              style={{
                backgroundColor: speed === opt ? 'var(--cobalt-primary)' : 'var(--ivory-paper)',
                color: speed === opt ? '#FFFFFF' : 'var(--stapler-ink)',
                borderColor: speed === opt ? 'var(--cobalt-primary)' : 'var(--hairline-strong)',
              }}
            >
              {opt}x
            </button>
          ))}
        </div>
      </div>
    </PixelWindow>
  );
}
