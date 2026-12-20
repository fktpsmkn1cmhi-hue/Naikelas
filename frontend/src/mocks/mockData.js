/**
 * Data Mock / Dummy untuk aplikasi SDM Roadmap.
 * Disimpan terpisah di src/mocks agar mudah diganti API Laravel nanti.
 */

export const SURVEY_QUESTIONS = [
  {
    id: 'background',
    question:
      'Halo! Aku Koko, asisten kariermu di SDM Roadmap. Pertama, status atau latar belakangmu saat ini apa?',
    type: 'single',
    options: [
      'Siswa SMK',
      'Siswa SMA',
      'Fresh Graduate (Lulusan Baru)',
      'Sedang Mencari Kerja / Menganggur',
    ],
    mood: 'greeting',
  },
  {
    id: 'major',
    question: 'Keren! Jurusan atau bidang pendidikan terakhir/saat ini apa? (Bisa ketik singkat ya)',
    type: 'text',
    placeholder: 'Contoh: RPL, TKJ, Akuntansi, IPA, Administrasi Perkantoran...',
    mood: 'greeting',
  },
  {
    id: 'interest',
    question: 'Bidang kerja apa yang paling membuatmu tertarik saat ini?',
    type: 'single',
    options: [
      'Web & Aplikasi Digital',
      'Administrasi Kantor & Data',
      'Desain Grafis & Konten Sosial Media',
      'Customer Service & Operasional Bisnis',
    ],
    mood: 'thinking',
  },
  {
    id: 'skills',
    question: 'Keterampilan apa saja yang sudah kamu miliki sekarang? (Boleh pilih lebih dari satu)',
    type: 'multiple',
    options: [
      'Microsoft Office / Google Docs',
      'Dasar HTML & CSS',
      'Desain Canva / Figma',
      'Komunikasi & Presentasi',
      'Pengolahan Data Excel / Spreadsheet',
      'Belum ada, mulai dari nol',
    ],
    mood: 'thinking',
  },
  {
    id: 'careerGoal',
    question: 'Target karier utamamu dalam 3–6 bulan ke depan ingin menjadi apa?',
    type: 'text',
    placeholder: 'Contoh: Junior Web Developer, Staff Admin, Social Media Specialist...',
    mood: 'happy',
  },
  {
    id: 'weeklyHours',
    question: 'Terakhir, berapa jam per minggu yang bisa kamu luangkan untuk belajar secara rutin?',
    type: 'single',
    options: [
      '3–5 jam / minggu (Santai)',
      '6–10 jam / minggu (Seimbang)',
      '11–15 jam / minggu (Fokus)',
      'Lebih dari 15 jam / minggu (Intensif)',
    ],
    mood: 'cheering',
  },
];

export function generateRoadmapFromSurvey(answers = {}, revisionNote = '', version = 1) {
  const interest = answers.interest || 'Web & Aplikasi Digital';
  const careerGoal = answers.careerGoal || 'Junior Talent Siap Kerja';
  const weeklyHours = answers.weeklyHours || '6–10 jam / minggu (Seimbang)';
  const isFastTrack = weeklyHours.includes('11') || weeklyHours.includes('15');
  const durMult = isFastTrack ? 1 : 2;

  const tracks = {
    'Web & Aplikasi Digital': [
      {
        id: 'lvl-1',
        level: 1,
        title: 'Fondasi Kerja Digital & Logika Web',
        targetSkills: ['HTML5 Semantik', 'CSS Dasar & Layout', 'Etika Kerja Digital'],
        duration: `${durMult} minggu`,
        status: 'in_progress',
        description: 'Membangun pemahaman dasar cara kerja web modern dan kebiasaan kerja tim kantor.',
      },
      {
        id: 'lvl-2',
        level: 2,
        title: 'Antarmuka Responsif & JavaScript Dasar',
        targetSkills: ['Flexbox & Grid', 'JavaScript ES6', 'Manipulasi DOM'],
        duration: `${durMult + 1} minggu`,
        status: 'locked',
        description: 'Membuat tampilan web yang rapi di HP maupun laptop dan interaktif untuk pengguna.',
      },
      {
        id: 'lvl-3',
        level: 3,
        title: 'Proyek Mini Portofolio & Git',
        targetSkills: ['Git & GitHub', 'Mini App Portofolio', 'Debugging Dasar'],
        duration: `${durMult + 1} minggu`,
        status: 'locked',
        description: 'Menyusun 1 proyek nyata yang bisa langsung dipamerkan ke HRD saat melamar.',
      },
      {
        id: 'lvl-4',
        level: 4,
        title: 'Simulasi Wawancara & Kesiapan Kerja',
        targetSkills: ['CV ATS-Friendly', 'Presentasi Proyek', 'Tes Teknis Dasar'],
        duration: '1 minggu',
        status: 'locked',
        description: 'Mempersiapkan dokumen lamaran dan latihan menjawab pertanyaan rekruter.',
      },
    ],
    'Administrasi Kantor & Data': [
      {
        id: 'lvl-1',
        level: 1,
        title: 'Dasar Administrasi & Korespondensi Kantor',
        targetSkills: ['Surat Menyurat Resmi', 'Pengarsipan Digital', 'Google Workspace'],
        duration: `${durMult} minggu`,
        status: 'in_progress',
        description: 'Menguasai standar dokumen kantor harian yang rapi, cepat, dan minim kesalahan.',
      },
      {
        id: 'lvl-2',
        level: 2,
        title: 'Pengolahan Data Spreadsheet & Excel Praktis',
        targetSkills: ['Rumus IF, VLOOKUP/XLOOKUP', 'Pivot Table', 'Laporan Mingguan'],
        duration: `${durMult + 1} minggu`,
        status: 'locked',
        description: 'Mengolah data inventaris, absensi, dan laporan keuangan sederhana dengan cepat.',
      },
      {
        id: 'lvl-3',
        level: 3,
        title: 'Manajemen Jadwal & Komunikasi Tim',
        targetSkills: ['Notulensi Rapat', 'Email Profesional', 'Koordinasi Proyek'],
        duration: `${durMult} minggu`,
        status: 'locked',
        description: 'Melatih ketelitian mengatur jadwal pimpinan, rapat, dan pelaporan berkala.',
      },
      {
        id: 'lvl-4',
        level: 4,
        title: 'Simulasi Tes Admin & Persiapan Kerja',
        targetSkills: ['Tes Kecepatan Entri Data', 'CV Siap Kerja', 'Simulasi Interview'],
        duration: '1 minggu',
        status: 'locked',
        description: 'Persiapan akhir menghadapi tes praktik Excel dan wawancara staf admin.',
      },
    ],
    'Desain Grafis & Konten Sosial Media': [
      {
        id: 'lvl-1',
        level: 1,
        title: 'Prinsip Desain Visual & Branding Dasar',
        targetSkills: ['Tipografi & Warna', 'Hierarki Visual', 'Canva / Figma Dasar'],
        duration: `${durMult} minggu`,
        status: 'in_progress',
        description: 'Memahami cara membuat visual yang bersih, enak dibaca, dan sesuai karakter brand.',
      },
      {
        id: 'lvl-2',
        level: 2,
        title: 'Produksi Konten Carousel & Copywriting',
        targetSkills: ['Copywriting Singkat', 'Kalender Konten', 'Desain Feed & Story'],
        duration: `${durMult + 1} minggu`,
        status: 'locked',
        description: 'Membuat paket konten siap tayang untuk Instagram, TikTok, dan LinkedIn.',
      },
      {
        id: 'lvl-3',
        level: 3,
        title: 'Studi Kasus Klien & Portofolio Visual',
        targetSkills: ['Brief Klien', 'Portofolio Behance/PDF', 'Revisi Terstruktur'],
        duration: `${durMult + 1} minggu`,
        status: 'locked',
        description: 'Mengerjakan simulasi brief bisnis nyata untuk membangun portofolio yang kuat.',
      },
      {
        id: 'lvl-4',
        level: 4,
        title: 'Personal Branding & Siap Melamar',
        targetSkills: ['CV Kreatif', 'Pitching Portofolio', 'Wawancara Kreatif'],
        duration: '1 minggu',
        status: 'locked',
        description: 'Menyiapkan cara mempresentasikan karya desain dengan percaya diri.',
      },
    ],
  };

  const baseLevels = tracks[interest] || tracks['Administrasi Kantor & Data'];

  // Jika ada catatan revisi dari Tahap 3, sesuaikan roadmap agar terasa responsif
  const levels = baseLevels.map((item, idx) => {
    if (!revisionNote) return { ...item };
    if (idx === 0) {
      return {
        ...item,
        title: `${item.title} (Disesuaikan)`,
        description: `${item.description} Penyesuaian diterapkan berdasarkan catatanmu: "${revisionNote}".`,
        targetSkills: [...item.targetSkills, 'Latihan Terfokus'],
      };
    }
    if (idx === 1 && revisionNote.toLowerCase().includes('cepat')) {
      return { ...item, duration: '1 minggu (dipercepat)' };
    }
    return { ...item };
  });

  return {
    id: `rm-${Date.now()}`,
    version,
    trackName: interest,
    careerGoal,
    weeklyHours,
    revisionNote: revisionNote || null,
    approved: false,
    createdAt: new Date().toISOString(),
    summary: revisionNote
      ? `Roadmap versi v${version} sudah disesuaikan untuk target "${careerGoal}" dengan mempertimbangkan masukanmu.`
      : `Roadmap khusus untuk target "${careerGoal}" berdasarkan bidang minat ${interest} dan waktu belajar ${weeklyHours}.`,
    levels,
  };
}

export function getMaterialsByRoadmap(roadmap) {
  const track = roadmap?.trackName || 'Web & Aplikasi Digital';
  const levels = roadmap?.levels || [];

  return levels.map((lvl, idx) => ({
    levelId: lvl.id,
    levelNumber: lvl.level,
    levelTitle: lvl.title,
    aiGuidance:
      idx === 0
        ? `Mulai dari artikel pengantar dulu agar paham gambar besarnya, lalu tonton video singkatnya. Jangan lupa klik "Tandai selesai" di tiap item ya!`
        : `Lanjutkan latihan praktik di Level ${lvl.level} supaya skill "${lvl.targetSkills[0]}" benar-benar menempel sebelum uji kompetensi.`,
    items: [
      {
        id: `${lvl.id}-art`,
        type: 'article',
        title: `Panduan Ringkas: ${lvl.targetSkills[0] || 'Dasar Kompetensi'}`,
        duration: '10 menit baca',
        summary: `Penjelasan terstruktur tentang konsep inti ${lvl.targetSkills[0]} beserta contoh penerapan langsung di lingkungan kerja ${track}.`,
        content: `Poin utama:\n1. Pahami standar kualitas yang dicari perusahaan untuk skill ${lvl.targetSkills[0]}.\n2. Gunakan checklist harian saat mengerjakan tugas agar hasil rapi dan konsisten.\n3. Dokumentasikan setiap hasil belajar ke dalam folder portofolio pribadimu.`,
      },
      {
        id: `${lvl.id}-vid`,
        type: 'video',
        title: `Video Praktik: Langkah demi Langkah ${lvl.title}`,
        duration: '12 menit',
        summary: 'Simulasi layar kerja nyata dengan studi kasus yang sering ditemui pemula.',
        videoPlaceholderLabel: `Preview Video Pembelajaran — Level ${lvl.level}: ${lvl.title}`,
      },
      {
        id: `${lvl.id}-lab`,
        type: 'exercise',
        title: `Latihan Mandiri: Mini Tugas ${lvl.targetSkills[1] || lvl.targetSkills[0]}`,
        duration: '25 menit',
        summary: `Kerjakan studi kasus ringan untuk melatih ${lvl.targetSkills[1] || lvl.targetSkills[0]} dan simpan hasilnya sebagai bukti belajar.`,
        checklist: [
          'Siapkan file kerja baru dengan penamaan rapi',
          'Terapkan minimal 3 prinsip dari materi artikel & video',
          'Periksa ulang hasil sebelum menandai selesai',
        ],
      },
      {
        id: `${lvl.id}-quiz`,
        type: 'quiz',
        title: `Kuis Singkat Level ${lvl.level}`,
        duration: '5 menit',
        question: `Manakah langkah terbaik saat mulai menerapkan ${lvl.targetSkills[0]} di pekerjaan kantor?`,
        options: [
          'Langsung bekerja tanpa membaca instruksi agar cepat selesai',
          'Memahami tujuan tugas, membuat kerangka rapi, lalu mengecek ulang hasilnya',
          'Menunggu orang lain menyelesaikan seluruh pekerjaan terlebih dahulu',
        ],
        correctIndex: 1,
      },
    ],
  }));
}

export const VALIDATION_QUESTIONS = [
  {
    id: 'q1',
    levelRef: 1,
    levelTitle: 'Level 1 — Fondasi & Etika Kerja',
    question:
      'Saat menerima tugas baru di hari pertama kerja dan ada instruksi yang kurang jelas, langkah paling profesional adalah...',
    options: [
      'Menebak-nebak sendiri tanpa bertanya supaya terlihat pintar',
      'Mencatat bagian yang belum jelas lalu bertanya secara ringkas dan sopan ke atasan/mentor',
      'Menunda pekerjaan sampai mendekati tenggat waktu',
    ],
    correctIndex: 1,
  },
  {
    id: 'q2',
    levelRef: 2,
    levelTitle: 'Level 2 — Keterampilan Teknis Inti',
    question:
      'Mengapa kita perlu memecah tugas besar menjadi langkah kecil (checklist) saat belajar maupun bekerja?',
    options: [
      'Agar progres mudah dipantau, risiko kesalahan turun, dan pekerjaan selesai tepat waktu',
      'Supaya daftar tugas terlihat panjang saja',
      'Tidak ada manfaatnya, lebih baik dikerjakan sekaligus tanpa rencana',
    ],
    correctIndex: 0,
  },
  {
    id: 'q3',
    levelRef: 2,
    levelTitle: 'Level 2 — Keterampilan Teknis Inti',
    question:
      'Ketika menemukan kesalahan (error/typo) pada dokumen atau kode yang sudah kamu kerjakan, tindakan terbaik adalah...',
    options: [
      'Menyembunyikannya agar tidak ketahuan',
      'Memperbaikinya segera, menguji ulang hasilnya, dan mencatat pelajaran agar tidak terulang',
      'Menyalahkan perangkat yang digunakan',
    ],
    correctIndex: 1,
  },
  {
    id: 'q4',
    levelRef: 3,
    levelTitle: 'Level 3 — Portofolio & Studi Kasus',
    question:
      'Apa fungsi utama proyek mini atau portofolio bagi siswa SMK/SMA dan fresh graduate saat melamar kerja?',
    options: [
      'Sebagai bukti nyata kemampuan praktik meski belum memiliki pengalaman kerja panjang',
      'Hanya syarat tambahan yang jarang dilihat rekruter',
      'Untuk menggantikan identitas diri di CV',
    ],
    correctIndex: 0,
  },
  {
    id: 'q5',
    levelRef: 4,
    levelTitle: 'Level 4 — Kesiapan Wawancara',
    question:
      'Saat wawancara ditanya "Apa kelebihanmu untuk posisi ini?", jawaban yang paling meyakinkan adalah...',
    options: [
      'Menyebutkan skill relevan yang dipelajari beserta contoh mini proyek/latihan yang sudah diselesaikan',
      'Menjawab "Saya bisa semuanya" tanpa penjelasan',
      'Diam saja karena takut salah bicara',
    ],
    correctIndex: 0,
  },
];

export const MOCK_VENDORS = [
  {
    id: 'vnd-karya',
    name: 'PT Karya Digital Nusantara',
    code: 'KD',
    logoTone: 'blue',
    sector: 'Web & Aplikasi Digital',
    city: 'Jakarta',
    address: 'Jakarta Selatan (Hybrid)',
    description:
      'Perusahaan pengembangan web dan perangkat lunak bisnis untuk UMKM. Data ini merupakan profil vendor contoh untuk simulasi.',
    websiteUrl: 'https://example.com/vendor/karya-digital',
  },
  {
    id: 'vnd-harmoni',
    name: 'CV Harmoni Solusi Kantor',
    code: 'HS',
    logoTone: 'mint',
    sector: 'Administrasi Kantor & Data',
    city: 'Bandung',
    address: 'Bandung (WFO)',
    description:
      'Penyedia layanan manajemen dokumen, pembukuan, dan dukungan administrasi perkantoran. Data ini merupakan profil vendor contoh untuk simulasi.',
    websiteUrl: 'https://example.com/vendor/harmoni-solusi',
  },
  {
    id: 'vnd-pastel',
    name: 'Studio Pastel Kreatif',
    code: 'SP',
    logoTone: 'lavender',
    sector: 'Desain Grafis & Konten Sosial Media',
    city: 'Remote',
    address: 'Remote (Seluruh Indonesia)',
    description:
      'Studio kreatif yang menangani produksi konten media sosial, desain materi promosi, dan identitas visual ringan. Data ini merupakan profil vendor contoh untuk simulasi.',
    websiteUrl: 'https://example.com/vendor/pastel-kreatif',
  },
  {
    id: 'vnd-sinar',
    name: 'PT Sinar Inovasi Teknologi',
    code: 'SI',
    logoTone: 'butter',
    sector: 'Web & Aplikasi Digital',
    city: 'Surabaya',
    address: 'Surabaya (WFO)',
    description:
      'Perusahaan teknologi operasional yang membuka jalur pelatihan kerja untuk lulusan baru di bidang web dan dukungan IT. Data ini merupakan profil vendor contoh untuk simulasi.',
    websiteUrl: 'https://example.com/vendor/sinar-inovasi',
  },
  {
    id: 'vnd-niaga',
    name: 'PT Niaga Laju Bersama',
    code: 'NL',
    logoTone: 'blush',
    sector: 'Customer Service & Operasional Bisnis',
    city: 'Yogyakarta',
    address: 'Yogyakarta (Hybrid)',
    description:
      'Perusahaan distribusi dan layanan pelanggan ritel yang membutuhkan staf operasional serta dukungan pelanggan. Data ini merupakan profil vendor contoh untuk simulasi.',
    websiteUrl: 'https://example.com/vendor/niaga-laju',
  },
];

export const MOCK_VENDORS_AND_JOBS = [
  {
    id: 'job-1',
    vendorId: 'vnd-karya',
    title: 'Junior Front-End Web Developer',
    vendor: 'PT Karya Digital Nusantara',
    category: 'Web & Aplikasi Digital',
    location: 'Jakarta Selatan (Hybrid)',
    city: 'Jakarta',
    type: 'Penuh waktu',
    salary: 'Rp 4.500.000 – Rp 6.000.000',
    matchScore: 94,
    skills: ['HTML5 Semantik', 'CSS Layout', 'JavaScript ES6', 'Git'],
    applyUrl: 'https://example.com/vendor/karya-digital-frontend',
  },
  {
    id: 'job-7',
    vendorId: 'vnd-karya',
    title: 'Magang UI & Layout Web',
    vendor: 'PT Karya Digital Nusantara',
    category: 'Web & Aplikasi Digital',
    location: 'Jakarta Selatan (Hybrid)',
    city: 'Jakarta',
    type: 'Magang',
    salary: 'Rp 2.200.000 – Rp 3.000.000',
    matchScore: 90,
    skills: ['HTML5 Semantik', 'CSS Dasar', 'Responsif HP'],
    applyUrl: 'https://example.com/vendor/karya-digital-magang',
  },
  {
    id: 'job-2',
    vendorId: 'vnd-harmoni',
    title: 'Staff Administrasi & Data Entry',
    vendor: 'CV Harmoni Solusi Kantor',
    category: 'Administrasi Kantor & Data',
    location: 'Bandung (WFO)',
    city: 'Bandung',
    type: 'Penuh waktu',
    salary: 'Rp 3.800.000 – Rp 4.800.000',
    matchScore: 91,
    skills: ['Excel / Spreadsheet', 'Pengarsipan Digital', 'Google Workspace'],
    applyUrl: 'https://example.com/vendor/harmoni-admin',
  },
  {
    id: 'job-6',
    vendorId: 'vnd-harmoni',
    title: 'Asisten Laporan & Spreadsheet',
    vendor: 'CV Harmoni Solusi Kantor',
    category: 'Administrasi Kantor & Data',
    location: 'Bandung / Remote',
    city: 'Bandung',
    type: 'Kontrak',
    salary: 'Rp 4.000.000 – Rp 5.000.000',
    matchScore: 88,
    skills: ['Pivot Table', 'Laporan Mingguan', 'Surat Menyurat'],
    applyUrl: 'https://example.com/vendor/harmoni-laporan',
  },
  {
    id: 'job-3',
    vendorId: 'vnd-pastel',
    title: 'Junior Social Media & Visual Designer',
    vendor: 'Studio Pastel Kreatif',
    category: 'Desain Grafis & Konten Sosial Media',
    location: 'Remote (Seluruh Indonesia)',
    city: 'Remote',
    type: 'Kontrak',
    salary: 'Rp 4.000.000 – Rp 5.200.000',
    matchScore: 89,
    skills: ['Canva / Figma', 'Copywriting', 'Kalender Konten'],
    applyUrl: 'https://example.com/vendor/pastel-kreatif',
  },
  {
    id: 'job-4',
    vendorId: 'vnd-sinar',
    title: 'IT Support & Web Operations Trainee',
    vendor: 'PT Sinar Inovasi Teknologi',
    category: 'Web & Aplikasi Digital',
    location: 'Surabaya (WFO)',
    city: 'Surabaya',
    type: 'Magang',
    salary: 'Rp 3.200.000 – Rp 4.200.000',
    matchScore: 86,
    skills: ['HTML & CSS', 'Debugging Dasar', 'Komunikasi Tim'],
    applyUrl: 'https://example.com/vendor/sinar-inovasi',
  },
  {
    id: 'job-5',
    vendorId: 'vnd-niaga',
    title: 'Customer Support & Admin Operasional',
    vendor: 'PT Niaga Laju Bersama',
    category: 'Customer Service & Operasional Bisnis',
    location: 'Yogyakarta (Hybrid)',
    city: 'Yogyakarta',
    type: 'Penuh waktu',
    salary: 'Rp 3.500.000 – Rp 4.500.000',
    matchScore: 84,
    skills: ['Komunikasi', 'Email Profesional', 'Spreadsheet Dasar'],
    applyUrl: 'https://example.com/vendor/niaga-laju',
  },
];
