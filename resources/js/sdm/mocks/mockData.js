/**
 * Data Mock / Dummy untuk aplikasi Naikelas.
 * Tema: Agentic Era — Human-AI Collaboration in the Digital Economy.
 * Disimpan terpisah di resources/js/sdm/mocks agar mudah diganti API Laravel.
 */

export const SURVEY_QUESTIONS = [
    {
        id: "background",
        question:
            "Halo, aku Sky, rekan kerja AI-mu di Naikelas. Pertama, status atau latar belakangmu saat ini apa?",
        type: "single",
        options: [
            "Siswa SMK",
            "Siswa SMA",
            "Fresh Graduate (Lulusan Baru)",
            "Sedang Mencari Kerja / Menganggur",
        ],
        mood: "greeting",
    },
    {
        id: "major",
        question: "Jurusan atau bidang pendidikan terakhir/saat ini apa? Ketik singkat saja ya.",
        type: "text",
        placeholder: "Contoh: RPL, TKJ, Akuntansi, IPA, Administrasi Perkantoran...",
        mood: "greeting",
    },
    {
        id: "interest",
        question: "Bidang kerja apa yang paling ingin kamu tuju saat ini?",
        type: "single",
        options: [
            "Web & Aplikasi Digital",
            "Administrasi Kantor & Data",
            "Desain Grafis & Konten Sosial Media",
            "Customer Service & Operasional Bisnis",
        ],
        mood: "thinking",
    },
    {
        id: "skills",
        question:
            "Keterampilan apa saja yang sudah kamu miliki sekarang? Boleh pilih lebih dari satu.",
        type: "multiple",
        options: [
            "Microsoft Office / Google Docs",
            "Dasar HTML & CSS",
            "Desain Canva / Figma",
            "Komunikasi & Presentasi",
            "Pengolahan Data Excel / Spreadsheet",
            "Belum ada, mulai dari nol",
        ],
        mood: "thinking",
    },
    {
        id: "careerGoal",
        question: "Target posisi karier utamamu dalam 3–6 bulan ke depan apa?",
        type: "text",
        placeholder: "Contoh: Junior Web Developer, Staff Admin, Social Media Specialist...",
        mood: "happy",
    },
    {
        id: "weeklyHours",
        question: "Berapa jam per minggu yang realistis kamu luangkan untuk belajar secara rutin?",
        type: "single",
        options: [
            "3–5 jam / minggu (Santai)",
            "6–10 jam / minggu (Seimbang)",
            "11–15 jam / minggu (Fokus)",
            "Lebih dari 15 jam / minggu (Intensif)",
        ],
        mood: "cheering",
    },
];

const TRACK_CONFIGS = {
    "Web & Aplikasi Digital": {
        targetRole: "Junior Front-End Web Developer",
        requiredSkills: [
            "HTML5 Semantik",
            "CSS Layout & Responsif",
            "JavaScript ES6 & DOM",
            "Git & Kolaborasi Tim",
            "Mini Proyek Portofolio",
        ],
        levels: [
            {
                id: "lvl-1",
                level: 1,
                title: "Fondasi Struktur Web & Etika Kerja Digital",
                targetSkills: ["HTML5 Semantik", "Struktur Dokumen", "Etika Kerja Tim"],
                baseWeeks: 2,
                description:
                    "Membangun fondasi struktur halaman web yang rapi dan kebiasaan komunikasi kerja profesional.",
                kokoReason:
                    "Sky menyarankan mulai dari sini agar pondasi struktur web kuat sebelum masuk ke tampilan dan kode interaktif.",
            },
            {
                id: "lvl-2",
                level: 2,
                title: "Tata Letak Responsif (Mobile-First CSS)",
                targetSkills: ["Flexbox & Grid", "Desain Responsif HP", "Tipografi & Kontras"],
                baseWeeks: 2,
                description:
                    "Membuat antarmuka yang nyaman dipakai di layar HP maupun desktop tanpa berantakan.",
                kokoReason:
                    "Sebagian besar lowongan Junior Front-End menguji kemampuan merapikan tampilan di layar HP terlebih dahulu.",
            },
            {
                id: "lvl-3",
                level: 3,
                title: "Logika JavaScript Dasar & Interaksi Pengguna",
                targetSkills: ["JavaScript ES6", "Manipulasi DOM", "Validasi Form"],
                baseWeeks: 3,
                description:
                    "Menghidupkan tombol, formulir, filter data, dan umpan balik pengguna secara langsung di browser.",
                kokoReason:
                    "Skill JavaScript dasar adalah pembeda utama antara pelamar yang hanya bisa desain statis dan yang siap kerja.",
            },
            {
                id: "lvl-4",
                level: 4,
                title: "Alur Kerja Git, Debugging & Mini Proyek Nyata",
                targetSkills: ["Git & GitHub", "Debugging Browser", "Mini App Portofolio"],
                baseWeeks: 2,
                description:
                    "Mengelola versi kode secara rapi dan menyusun satu proyek mini yang bisa ditunjukkan ke rekruter.",
                kokoReason:
                    "Perusahaan hampir selalu menanyakan link proyek nyata dan kebiasaan memakai Git saat tes awal.",
            },
            {
                id: "lvl-5",
                level: 5,
                title: "Simulasi Tes Teknis & Kesiapan Wawancara",
                targetSkills: ["CV ATS-Friendly", "Presentasi Proyek", "Simulasi Interview"],
                baseWeeks: 1,
                description:
                    "Merapikan CV, melatih cara menjelaskan proses kerja, dan menghadapi wawancara kerja pertama.",
                kokoReason:
                    "Banyak kandidat punya skill bagus tapi gugur saat wawancara karena belum latihan menjelaskan hasil kerjanya.",
            },
        ],
    },
    "Administrasi Kantor & Data": {
        targetRole: "Staff Administrasi & Data Entry",
        requiredSkills: [
            "Surat Menyurat & Arsip Digital",
            "Rumus Excel (IF, VLOOKUP/XLOOKUP)",
            "Pivot Table & Laporan Mingguan",
            "Manajemen Jadwal & Notulensi",
            "Tes Kecepatan & Ketelitian Data",
        ],
        levels: [
            {
                id: "lvl-1",
                level: 1,
                title: "Dasar Administrasi & Pengarsipan Digital",
                targetSkills: ["Surat Menyurat Resmi", "Pengarsipan Digital", "Google Workspace"],
                baseWeeks: 2,
                description:
                    "Menguasai standar dokumen kantor harian, penamaan folder rapi, dan pengelolaan berkas digital.",
                kokoReason:
                    "Sky menempatkan ini di awal karena kerapian arsip adalah tugas harian pertama staf admin baru.",
            },
            {
                id: "lvl-2",
                level: 2,
                title: "Spreadsheet & Rumus Excel Praktis",
                targetSkills: ["Rumus IF & SUMIF", "VLOOKUP / XLOOKUP", "Validasi Data"],
                baseWeeks: 2,
                description:
                    "Mengolah data absensi, inventaris, dan rekap transaksi dengan cepat dan minim kesalahan.",
                kokoReason:
                    "Lebih dari 80% tes praktik lowongan staf admin menguji rumus pencarian dan rekap data di Excel.",
            },
            {
                id: "lvl-3",
                level: 3,
                title: "Pivot Table & Penyusunan Laporan Mingguan",
                targetSkills: ["Pivot Table", "Grafik Ringkas", "Laporan Operasional"],
                baseWeeks: 2,
                description:
                    "Mengubah tabel mentah menjadi laporan ringkas yang mudah dibaca pimpinan.",
                kokoReason:
                    "Kemampuan merangkum data mentah menjadi laporan rapi membuatmu menonjol dibanding pelamar pemula lain.",
            },
            {
                id: "lvl-4",
                level: 4,
                title: "Korespondensi Email, Jadwal & Notulensi Rapat",
                targetSkills: ["Email Profesional", "Notulensi Rapat", "Koordinasi Tim"],
                baseWeeks: 2,
                description:
                    "Melatih ketelitian mengatur kalender tim, mencatat hasil rapat, dan menulis email kerja yang sopan.",
                kokoReason:
                    "Staf admin menjadi penghubung antar-divisi sehingga kejelasan tulisan dan ketepatan jadwal sangat dinilai.",
            },
            {
                id: "lvl-5",
                level: 5,
                title: "Simulasi Tes Praktik Admin & Wawancara",
                targetSkills: ["Tes Kecepatan Data", "CV Siap Kerja", "Simulasi Interview"],
                baseWeeks: 1,
                description:
                    "Latihan studi kasus tes Excel berbatas waktu serta persiapan menjawab pertanyaan HRD.",
                kokoReason:
                    "Latihan simulasi membantu kamu tetap tenang dan teliti saat menghadapi tes praktik perusahaan.",
            },
        ],
    },
    "Desain Grafis & Konten Sosial Media": {
        targetRole: "Junior Social Media & Visual Designer",
        requiredSkills: [
            "Tipografi, Warna & Hierarki Visual",
            "Desain Feed & Carousel (Canva/Figma)",
            "Copywriting Singkat & Kalender Konten",
            "Eksekusi Brief Klien & Revisi",
            "Portofolio Visual & Pitching",
        ],
        levels: [
            {
                id: "lvl-1",
                level: 1,
                title: "Prinsip Desain Visual & Hierarki Informasi",
                targetSkills: ["Tipografi & Warna", "Hierarki Visual", "Canva / Figma Dasar"],
                baseWeeks: 2,
                description:
                    "Memahami cara menyusun visual yang bersih, terbaca jelas di layar HP, dan sesuai karakter brand.",
                kokoReason:
                    "Sky menyarankan menguasai dasar hierarki visual dulu agar desainmu langsung terlihat rapi tanpa ramai.",
            },
            {
                id: "lvl-2",
                level: 2,
                title: "Produksi Konten Feed, Story & Carousel",
                targetSkills: [
                    "Desain Carousel",
                    "Konsistensi Template",
                    "Ekspor Aset Siap Tayang",
                ],
                baseWeeks: 2,
                description:
                    "Membuat seri konten visual siap tayang untuk Instagram, TikTok, dan LinkedIn.",
                kokoReason:
                    "Format carousel dan konten berseri adalah tugas paling rutin untuk posisi junior desain konten.",
            },
            {
                id: "lvl-3",
                level: 3,
                title: "Copywriting Singkat & Kalender Konten",
                targetSkills: ["Copywriting Singkat", "Kalender Konten", "Riset Audiens"],
                baseWeeks: 2,
                description:
                    "Menyusun pesan singkat yang jelas dan menjadwalkan publikasi mingguan secara teratur.",
                kokoReason:
                    "Banyak perusahaan kecil-menengah mencari desainer yang juga mampu merapikan teks caption dan jadwal.",
            },
            {
                id: "lvl-4",
                level: 4,
                title: "Studi Kasus Brief Klien & Revisi Terstruktur",
                targetSkills: ["Membaca Brief", "Manajemen Revisi", "Portofolio PDF/Link"],
                baseWeeks: 2,
                description:
                    "Mengerjakan simulasi brief bisnis nyata dari awal hingga menyusunnya menjadi studi kasus portofolio.",
                kokoReason:
                    "Di dunia kerja nyata, kemampuan memahami brief dan merespons revisi sama pentingnya dengan estetika.",
            },
            {
                id: "lvl-5",
                level: 5,
                title: "Personal Branding & Presentasi Portofolio",
                targetSkills: ["CV Kreatif", "Pitching Karya", "Wawancara Kreatif"],
                baseWeeks: 1,
                description:
                    "Melatih cara menjelaskan alasan di balik pilihan desainmu saat wawancara kerja.",
                kokoReason:
                    "Rekruter kreatif ingin mendengar proses berpikirmu, bukan hanya melihat gambar hasil akhirnya.",
            },
        ],
    },
    "Customer Service & Operasional Bisnis": {
        targetRole: "Customer Support & Admin Operasional",
        requiredSkills: [
            "Komunikasi Empatik & Standar Layanan",
            "Penanganan Keluhan & Eskalasi Tiket",
            "Pencatatan Transaksi & Spreadsheet",
            "Koordinasi Gudang / Pengiriman",
            "Simulasi Roleplay Layanan Pelanggan",
        ],
        levels: [
            {
                id: "lvl-1",
                level: 1,
                title: "Dasar Komunikasi Layanan & Etika Respons",
                targetSkills: ["Bahasa Sopan & Jelas", "Empati Pelanggan", "Template Balasan"],
                baseWeeks: 2,
                description:
                    "Menyusun balasan chat dan telepon yang cepat dipahami, ramah, dan tidak berbelit.",
                kokoReason:
                    "Kesan pertama pelanggan ditentukan oleh kejelasan dan ketenangan respons awalmu.",
            },
            {
                id: "lvl-2",
                level: 2,
                title: "Penanganan Keluhan & Sistem Tiket",
                targetSkills: ["Klarifikasi Masalah", "Eskalasi Tiket", "Pencatatan Kasus"],
                baseWeeks: 2,
                description:
                    "Mempelajari alur menangani komplain pelanggan dengan tenang hingga tuntas.",
                kokoReason:
                    "Rekruter CS paling sering menguji bagaimana kamu tetap tenang saat menghadapi pelanggan yang kecewa.",
            },
            {
                id: "lvl-3",
                level: 3,
                title: "Rekap Pesanan & Laporan Operasional Harian",
                targetSkills: ["Spreadsheet Pesanan", "Cek Status Kirim", "Laporan Harian"],
                baseWeeks: 2,
                description:
                    "Mencatat pesanan, retur, dan laporan kendala harian dengan data yang akurat.",
                kokoReason:
                    "Ketelitian pencatatan mencegah selisih stok dan mempercepat koordinasi dengan tim gudang.",
            },
            {
                id: "lvl-4",
                level: 4,
                title: "Koordinasi Lintas Tim & Evaluasi Layanan",
                targetSkills: ["Follow-up Internal", "Ringkasan Masukan", "SLA Respons"],
                baseWeeks: 2,
                description:
                    "Menjaga target waktu respons (SLA) dan menyampaikan masukan pelanggan ke tim terkait.",
                kokoReason:
                    "Memahami target waktu respons membuktikan kamu siap bekerja dalam sistem operasional bisnis.",
            },
            {
                id: "lvl-5",
                level: 5,
                title: "Simulasi Roleplay CS & Kesiapan Wawancara",
                targetSkills: ["Roleplay Chat/Call", "CV Operasional", "Simulasi Interview"],
                baseWeeks: 1,
                description:
                    "Latihan skenario layanan pelanggan nyata dan persiapan wawancara kerja.",
                kokoReason:
                    "Tes wawancara posisi CS hampir selalu menyertakan simulasi membalas pesan pelanggan.",
            },
        ],
    },
};

export function getWeeklyTargetFromHours(weeklyHours = "") {
    if (weeklyHours.includes("15")) return 5;
    if (weeklyHours.includes("11")) return 4;
    if (weeklyHours.includes("6")) return 3;
    return 2;
}

export function computeTargetJobMatch(
    answers = {},
    trackName = "Web & Aplikasi Digital",
    completedCount = 0,
    totalItems = 20,
) {
    const cfg = TRACK_CONFIGS[trackName] || TRACK_CONFIGS["Web & Aplikasi Digital"];
    const userSkills = Array.isArray(answers?.skills) ? answers.skills : [];
    const hasAnySkill = userSkills.length > 0 && !userSkills.includes("Belum ada, mulai dari nol");

    // Hitung skill yang sudah dimiliki berdasarkan jawaban survei + progres level selesai
    const completedLevels = Math.floor(completedCount / 4);
    const ownedSkills = [];
    const missingSkills = [];

    cfg.requiredSkills.forEach((req, idx) => {
        const matchedFromSurvey =
            hasAnySkill &&
            ((req.toLowerCase().includes("html") && userSkills.some((s) => s.includes("HTML"))) ||
                (req.toLowerCase().includes("excel") &&
                    userSkills.some((s) => s.includes("Excel"))) ||
                (req.toLowerCase().includes("arsip") &&
                    userSkills.some((s) => s.includes("Office"))) ||
                (req.toLowerCase().includes("canva") &&
                    userSkills.some((s) => s.includes("Canva"))) ||
                (req.toLowerCase().includes("komunikasi") &&
                    userSkills.some((s) => s.includes("Komunikasi"))));

        if (matchedFromSurvey || idx < completedLevels) {
            ownedSkills.push(req);
        } else {
            missingSkills.push(req);
        }
    });

    const baseFromSurvey = hasAnySkill ? 38 : 28;
    const progressGain = totalItems > 0 ? Math.round((completedCount / totalItems) * 56) : 0;
    const matchPercent = Math.min(96, baseFromSurvey + progressGain);

    return {
        targetRole: answers?.careerGoal || cfg.targetRole,
        requiredSkills: cfg.requiredSkills,
        ownedSkills,
        missingSkills,
        matchPercent,
    };
}

export function generateRoadmapFromSurvey(answers = {}, revisionNote = "", version = 1) {
    const interest = answers.interest || "Web & Aplikasi Digital";
    const cfg = TRACK_CONFIGS[interest] || TRACK_CONFIGS["Web & Aplikasi Digital"];
    const careerGoal = answers.careerGoal || cfg.targetRole;
    const weeklyHours = answers.weeklyHours || "6–10 jam / minggu (Seimbang)";
    const isFastTrack = weeklyHours.includes("11") || weeklyHours.includes("15");
    const noteLower = (revisionNote || "").toLowerCase();
    const wantsFaster =
        noteLower.includes("cepat") || noteLower.includes("padat") || noteLower.includes("singkat");
    const wantsLighter =
        noteLower.includes("santai") || noteLower.includes("ringan") || noteLower.includes("pelan");

    const levels = cfg.levels.map((item, idx) => {
        let weeks = isFastTrack ? Math.max(1, item.baseWeeks - 1) : item.baseWeeks;
        if (wantsFaster) weeks = Math.max(1, weeks - 1);
        if (wantsLighter) weeks += 1;

        const adjusted = {
            id: item.id,
            level: item.level,
            title: item.title,
            targetSkills: [...item.targetSkills],
            weeks,
            duration: `${weeks} minggu`,
            status: idx === 0 ? "in_progress" : "locked",
            description: item.description,
            kokoReason: item.kokoReason,
        };

        if (revisionNote && idx === 0) {
            adjusted.description = `${item.description} Disesuaikan berdasarkan catatanmu: "${revisionNote}".`;
            adjusted.kokoReason = `${item.kokoReason} Sky juga menyesuaikan ritme awal mengikuti masukanmu.`;
        }
        return adjusted;
    });

    const totalWeeks = levels.reduce((sum, l) => sum + l.weeks, 0);
    const targetJobMatch = computeTargetJobMatch(answers, interest, 0, levels.length * 4);

    return {
        id: `rm-${Date.now()}`,
        version,
        trackName: interest,
        careerGoal,
        weeklyHours,
        weeklyTargetSessions: getWeeklyTargetFromHours(weeklyHours),
        totalWeeks,
        revisionNote: revisionNote || null,
        approved: false,
        createdAt: new Date().toISOString(),
        summary: revisionNote
            ? `Roadmap versi v${version} (${levels.length} level, total ±${totalWeeks} minggu) telah disesuaikan untuk target "${careerGoal}".`
            : `Roadmap 5 level (±${totalWeeks} minggu) khusus target "${careerGoal}" berdasarkan bidang ${interest} dan waktu belajar ${weeklyHours}.`,
        targetJobMatch,
        levels,
    };
}

export function previewRevisionImpact(answers = {}, currentRoadmap, revisionNote = "") {
    const nextVersion = (currentRoadmap?.version || 1) + 1;
    const candidate = generateRoadmapFromSurvey(answers, revisionNote, nextVersion);
    const oldWeeks = currentRoadmap?.totalWeeks || 9;
    const newWeeks = candidate.totalWeeks;
    const diffWeeks = newWeeks - oldWeeks;

    let paceImpact =
        "Total estimasi waktu tetap sama, fokus materi pada Level 1 diperbarui sesuai catatanmu.";
    if (diffWeeks < 0) {
        paceImpact = `Estimasi waktu lebih cepat ${Math.abs(diffWeeks)} minggu (dari ${oldWeeks} minggu menjadi ${newWeeks} minggu), dengan beban latihan mingguan sedikit lebih padat.`;
    } else if (diffWeeks > 0) {
        paceImpact = `Estimasi waktu bertambah ${diffWeeks} minggu (dari ${oldWeeks} minggu menjadi ${newWeeks} minggu) agar ritme belajar terasa lebih ringan dan tidak membebani.`;
    }

    return {
        candidate,
        impact: {
            oldWeeks,
            newWeeks,
            diffWeeks,
            paceImpact,
            note: revisionNote,
            affectedLevels: ["Level 1 (penyesuaian fokus)", "Estimasi durasi Level 1–5"],
        },
    };
}

export const AI_COLLAB_OPTIONAL_MODULE = {
    id: "opt-ai-collab",
    title: "Cara Bekerja Bareng AI Secara Cerdas di Dunia Kerja",
    duration: "10 menit baca",
    summary:
        "Materi opsional singkat tentang bagaimana manusia dan AI saling melengkapi: AI membantu merangkum, menyusun draf, dan mengecek ulang; manusia tetap memegang keputusan akhir dan tanggung jawab kualitas.",
    points: [
        "Gunakan AI untuk mempercepat draf awal, bukan menyalin mentah tanpa diperiksa.",
        "Selalu verifikasi fakta, angka, dan konteks perusahaan sebelum mengirim hasil kerja.",
        "Jelaskan konteks tugas dengan spesifik agar saran AI lebih tepat sasaran.",
        "Keputusan akhir tetap di tanganmu: kamu berhak menerima, mengubah, atau menolak saran AI.",
    ],
};

export function getMaterialsByRoadmap(roadmap) {
    const track = roadmap?.trackName || "Web & Aplikasi Digital";
    const levels = roadmap?.levels || [];

    return levels.map((lvl, idx) => ({
        levelId: lvl.id,
        levelNumber: lvl.level,
        levelTitle: lvl.title,
        kokoReason: lvl.kokoReason,
        aiGuidance:
            idx === 0
                ? `Mulai dari Tugas Hari Ini (1 artikel + 1 latihan, ±15 menit) agar langsung terasa kemajuannya. Simpan catatan latihanmu untuk bahan portofolio nanti.`
                : `Di Level ${lvl.level}, fokuskan praktik pada "${lvl.targetSkills[0]}". Jangan lupa simpan ringkasan latihanmu agar Sky bisa membantumu merangkum portofolio.`,
        items: [
            {
                id: `${lvl.id}-art`,
                type: "article",
                title: `Panduan Ringkas: ${lvl.targetSkills[0] || "Konsep Inti"}`,
                duration: "7 menit baca",
                summary: `Penjelasan terstruktur mengenai ${lvl.targetSkills[0]} beserta contoh penerapan nyata di lingkungan kerja ${track}.`,
                content: `Poin penting:\n1. Pahami standar kualitas yang diharapkan tim kerja untuk skill ${lvl.targetSkills[0]}.\n2. Pecah pekerjaan menjadi langkah kecil agar mudah diperiksa ulang.\n3. Simpan catatan atau contoh kerjamu di akhir level sebagai bahan portofolio.`,
            },
            {
                id: `${lvl.id}-vid`,
                type: "video",
                title: `Video Praktik: Langkah demi Langkah ${lvl.title}`,
                duration: "10 menit",
                summary:
                    "Simulasi alur kerja nyata dengan studi kasus yang sering dihadapi talenta pemula.",
                videoPlaceholderLabel: `Preview Video Pembelajaran — Level ${lvl.level}: ${lvl.title}`,
            },
            {
                id: `${lvl.id}-lab`,
                type: "exercise",
                title: `Latihan Mandiri: Mini Tugas ${lvl.targetSkills[1] || lvl.targetSkills[0]}`,
                duration: "8 menit praktik",
                summary: `Kerjakan studi kasus ringan untuk melatih ${lvl.targetSkills[1] || lvl.targetSkills[0]}, lalu simpan hasilnya di kotak bahan portofolio di bawah.`,
                checklist: [
                    "Siapkan file atau catatan kerja baru dengan penamaan rapi",
                    "Terapkan minimal 2 prinsip utama dari artikel dan video",
                    "Simpan ringkasan hasil atau tautan latihan sebagai bahan portofolio",
                ],
            },
            {
                id: `${lvl.id}-quiz`,
                type: "quiz",
                title: `Kuis Singkat Level ${lvl.level}`,
                duration: "4 menit",
                question: `Manakah langkah terbaik saat menerapkan ${lvl.targetSkills[0]} pada tugas kantor nyata?`,
                options: [
                    "Langsung bekerja tanpa membaca instruksi agar terlihat cepat",
                    "Memahami tujuan tugas, menyusun langkah rapi, lalu mengecek ulang hasilnya sebelum diserahkan",
                    "Menunggu rekan kerja menyelesaikan semuanya tanpa bertanya",
                ],
                correctIndex: 1,
                altExplanation: `Bayangkan ${lvl.targetSkills[0]} seperti menyiapkan berkas rapat penting: jika kita cek instruksi dulu dan periksa ulang hasilnya, kesalahan bisa dicegah sejak awal dan tim lebih percaya pada kerjamu.`,
                extraPractice: `Latihan tambahan singkat (5 menit): tuliskan 3 poin pemeriksaan ulang (checklist pribadi) yang akan kamu cek sebelum mengumpulkan tugas ${lvl.targetSkills[0]}.`,
            },
        ],
    }));
}

export const VALIDATION_QUESTIONS = [
    {
        id: "q1",
        levelRef: 1,
        levelTitle: "Level 1 — Fondasi & Etika Kerja",
        question:
            "Saat menerima tugas baru di hari pertama kerja dan ada instruksi yang kurang jelas, langkah paling profesional adalah...",
        options: [
            "Menebak-nebak sendiri tanpa bertanya supaya terlihat pintar",
            "Mencatat bagian yang belum jelas lalu bertanya secara ringkas dan sopan ke atasan atau mentor",
            "Menunda pekerjaan sampai mendekati tenggat waktu",
        ],
        correctIndex: 1,
    },
    {
        id: "q2",
        levelRef: 2,
        levelTitle: "Level 2 — Keterampilan Praktis Inti",
        question:
            "Mengapa memecah tugas besar menjadi langkah kecil (checklist) sangat membantu saat bekerja?",
        options: [
            "Agar progres mudah dipantau, risiko kesalahan turun, dan pekerjaan selesai tepat waktu",
            "Supaya daftar tugas terlihat panjang saja",
            "Tidak ada manfaatnya, lebih baik dikerjakan sekaligus tanpa rencana",
        ],
        correctIndex: 0,
    },
    {
        id: "q3",
        levelRef: 3,
        levelTitle: "Level 3 — Eksekusi & Ketelitian",
        question:
            "Ketika menemukan kesalahan pada dokumen, data, atau kode yang sudah kamu kerjakan, tindakan terbaik adalah...",
        options: [
            "Menyembunyikannya agar tidak ketahuan",
            "Memperbaikinya segera, menguji ulang hasilnya, dan mencatat pelajaran agar tidak terulang",
            "Menyalahkan perangkat yang digunakan",
        ],
        correctIndex: 1,
    },
    {
        id: "q4",
        levelRef: 4,
        levelTitle: "Level 4 — Proyek Nyata & Kolaborasi",
        question:
            "Bagaimana cara kerja kolaborasi manusia dan AI yang paling sehat saat menyelesaikan tugas kantor?",
        options: [
            "Menyalin mentah seluruh hasil AI tanpa membaca ulang",
            "Menggunakan AI untuk membantu menyusun draf dan ide, lalu manusia memeriksa fakta dan mengambil keputusan akhir",
            "Menolak menggunakan teknologi sama sekali meski mempercepat pekerjaan",
        ],
        correctIndex: 1,
    },
    {
        id: "q5",
        levelRef: 5,
        levelTitle: "Level 5 — Kesiapan Wawancara",
        question:
            "Saat wawancara ditanya mengenai bukti kemampuanmu meski baru lulus, jawaban yang paling meyakinkan adalah...",
        options: [
            "Menyebutkan skill relevan yang dipelajari beserta contoh latihan atau proyek mini yang sudah diselesaikan",
            "Menjawab bahwa kamu bisa semuanya tanpa contoh nyata",
            "Diam saja karena belum punya pengalaman kerja panjang",
        ],
        correctIndex: 0,
    },
];

export const PORTFOLIO_PROJECT_SUGGESTIONS = {
    "Web & Aplikasi Digital": {
        projectTitle: "Halaman Profil Produk UMKM Responsif",
        brief: "Buat 1 halaman web sederhana untuk usaha lokal (menu, keunggulan, tombol kontak) yang rapi di HP dan laptop.",
        draftTemplate: (title, exercisesCount) =>
            `Proyek "${title}" disusun sebagai bukti praktik setelah menyelesaikan 5 level pembelajaran Web & Aplikasi Digital (termasuk ${exercisesCount} latihan mandiri). Proyek ini menerapkan struktur HTML semantik, tata letak responsif mobile-first, dan interaksi tombol yang bersih.`,
    },
    "Administrasi Kantor & Data": {
        projectTitle: "Template Rekap Inventaris & Laporan Mingguan",
        brief: "Susun 1 workbook spreadsheet berisi tabel data transaksi contoh, rumus otomatis (IF/XLOOKUP), dan ringkasan Pivot Table.",
        draftTemplate: (title, exercisesCount) =>
            `Proyek "${title}" merupakan studi kasus administrasi perkantoran setelah menuntaskan 5 level pembelajaran (dengan ${exercisesCount} latihan mandiri). Berisi struktur pengarsipan rapi, rumus rekap otomatis, serta ringkasan laporan siap baca.`,
    },
    "Desain Grafis & Konten Sosial Media": {
        projectTitle: "Paket 5 Slide Carousel Edukasi Brand Lokal",
        brief: "Buat 1 seri carousel (5 slide) lengkap dengan hierarki tipografi, warna konsisten, dan draf caption singkat.",
        draftTemplate: (title, exercisesCount) =>
            `Proyek "${title}" disusun dari hasil belajar 5 level Desain Grafis & Konten (didukung ${exercisesCount} latihan mandiri). Menampilkan konsistensi tata letak, keterbacaan di layar HP, dan pesan visual yang terarah.`,
    },
    "Customer Service & Operasional Bisnis": {
        projectTitle: "Buku Panduan Respons & Log Penanganan Keluhan",
        brief: "Susun 5 skenario balasan keluhan pelanggan yang empatik beserta tabel pencatatan tiket dan status penyelesaian.",
        draftTemplate: (title, exercisesCount) =>
            `Proyek "${title}" merangkum penerapan standar layanan pelanggan dari 5 level pembelajaran (${exercisesCount} latihan mandiri), mencakup template respons cepat, alur eskalasi, dan pencatatan operasional.`,
    },
};

export const DEEP_DIVE_MODULES = {
    "Web & Aplikasi Digital": [
        {
            id: "dd-web-1",
            title: "Tantangan Integrasi API Publik (Fetch & Loading State)",
            duration: "45 menit",
            description:
                "Hubungkan halaman web mini-mu ke data JSON nyata dengan state loading, kosong, dan error yang rapi.",
        },
        {
            id: "dd-web-2",
            title: "Audit Aksesibilitas Keyboard & Kontras Warna",
            duration: "30 menit",
            description:
                "Uji navigasi penuh hanya memakai tombol Tab dan Enter serta periksa kontras warna di layar HP.",
        },
    ],
    "Administrasi Kantor & Data": [
        {
            id: "dd-adm-1",
            title: "Tantangan Dashboard Rekap Bulanan Otomatis",
            duration: "45 menit",
            description:
                "Gabungkan 3 sheet data terpisah menjadi satu halaman ringkasan otomatis bebas kesalahan rumus.",
        },
        {
            id: "dd-adm-2",
            title: "Simulasi Korespondensi & SOP Pengarsipan Tim",
            duration: "30 menit",
            description:
                "Susun SOP penamaan file dan jadwal rapat lintas divisi untuk tim beranggotakan 10 orang.",
        },
    ],
    "Desain Grafis & Konten Sosial Media": [
        {
            id: "dd-des-1",
            title: "Tantangan Sistem Template Brand 3 Format",
            duration: "45 menit",
            description:
                "Adaptasi satu kampanye ke 3 ukuran berbeda (Feed, Story, Banner Web) tanpa mengorbankan keterbacaan.",
        },
        {
            id: "dd-des-2",
            title: "Simulasi Revisi Brief Klien dalam 20 Menit",
            duration: "25 menit",
            description:
                "Ubah arah visual berdasarkan masukan klien baru sambil tetap menjaga konsistensi grid.",
        },
    ],
    "Customer Service & Operasional Bisnis": [
        {
            id: "dd-cs-1",
            title: "Tantangan Penanganan 5 Tiket Prioritas Bersamaan",
            duration: "35 menit",
            description:
                "Urutkan prioritas keluhan berdasarkan urgensi SLA dan susun balasan empatik untuk masing-masing kasus.",
        },
        {
            id: "dd-cs-2",
            title: "Analisis Akar Masalah Keluhan Berulang",
            duration: "30 menit",
            description:
                "Rangkum pola keluhan mingguan menjadi 3 usulan perbaikan operasional untuk manajemen.",
        },
    ],
};

export const MOCK_VENDORS = [
    {
        id: "vnd-karya",
        name: "PT Karya Digital Nusantara",
        code: "KD",
        logoTone: "blue",
        sector: "Web & Aplikasi Digital",
        city: "Jakarta",
        address: "Jakarta Selatan (Hybrid)",
        description:
            "Perusahaan pengembangan web dan perangkat lunak bisnis untuk UMKM. Data ini merupakan profil vendor contoh untuk simulasi.",
        websiteUrl: "https://example.com/vendor/karya-digital",
    },
    {
        id: "vnd-harmoni",
        name: "CV Harmoni Solusi Kantor",
        code: "HS",
        logoTone: "mint",
        sector: "Administrasi Kantor & Data",
        city: "Bandung",
        address: "Bandung (WFO)",
        description:
            "Penyedia layanan manajemen dokumen, pembukuan, dan dukungan administrasi perkantoran. Data ini merupakan profil vendor contoh untuk simulasi.",
        websiteUrl: "https://example.com/vendor/harmoni-solusi",
    },
    {
        id: "vnd-pastel",
        name: "Studio Pastel Kreatif",
        code: "SP",
        logoTone: "lavender",
        sector: "Desain Grafis & Konten Sosial Media",
        city: "Remote",
        address: "Remote (Seluruh Indonesia)",
        description:
            "Studio kreatif yang menangani produksi konten media sosial, desain materi promosi, dan identitas visual ringan. Data ini merupakan profil vendor contoh untuk simulasi.",
        websiteUrl: "https://example.com/vendor/pastel-kreatif",
    },
    {
        id: "vnd-sinar",
        name: "PT Sinar Inovasi Teknologi",
        code: "SI",
        logoTone: "butter",
        sector: "Web & Aplikasi Digital",
        city: "Surabaya",
        address: "Surabaya (WFO)",
        description:
            "Perusahaan teknologi operasional yang membuka jalur pelatihan kerja untuk lulusan baru di bidang web dan dukungan IT. Data ini merupakan profil vendor contoh untuk simulasi.",
        websiteUrl: "https://example.com/vendor/sinar-inovasi",
    },
    {
        id: "vnd-niaga",
        name: "PT Niaga Laju Bersama",
        code: "NL",
        logoTone: "blush",
        sector: "Customer Service & Operasional Bisnis",
        city: "Yogyakarta",
        address: "Yogyakarta (Hybrid)",
        description:
            "Perusahaan distribusi dan layanan pelanggan ritel yang membutuhkan staf operasional serta dukungan pelanggan. Data ini merupakan profil vendor contoh untuk simulasi.",
        websiteUrl: "https://example.com/vendor/niaga-laju",
    },
];

export const MOCK_VENDORS_AND_JOBS = [
    {
        id: "job-1",
        vendorId: "vnd-karya",
        title: "Junior Front-End Web Developer",
        vendor: "PT Karya Digital Nusantara",
        category: "Web & Aplikasi Digital",
        location: "Jakarta Selatan (Hybrid)",
        city: "Jakarta",
        type: "Penuh waktu",
        salary: "Rp 4.500.000 – Rp 6.000.000",
        matchScore: 94,
        skills: ["HTML5 Semantik", "CSS Layout", "JavaScript ES6", "Git"],
        applyUrl: "https://example.com/vendor/karya-digital-frontend",
    },
    {
        id: "job-7",
        vendorId: "vnd-karya",
        title: "Magang UI & Layout Web",
        vendor: "PT Karya Digital Nusantara",
        category: "Web & Aplikasi Digital",
        location: "Jakarta Selatan (Hybrid)",
        city: "Jakarta",
        type: "Magang",
        salary: "Rp 2.200.000 – Rp 3.000.000",
        matchScore: 90,
        skills: ["HTML5 Semantik", "CSS Dasar", "Responsif HP"],
        applyUrl: "https://example.com/vendor/karya-digital-magang",
    },
    {
        id: "job-2",
        vendorId: "vnd-harmoni",
        title: "Staff Administrasi & Data Entry",
        vendor: "CV Harmoni Solusi Kantor",
        category: "Administrasi Kantor & Data",
        location: "Bandung (WFO)",
        city: "Bandung",
        type: "Penuh waktu",
        salary: "Rp 3.800.000 – Rp 4.800.000",
        matchScore: 91,
        skills: ["Excel / Spreadsheet", "Pengarsipan Digital", "Google Workspace"],
        applyUrl: "https://example.com/vendor/harmoni-admin",
    },
    {
        id: "job-6",
        vendorId: "vnd-harmoni",
        title: "Asisten Laporan & Spreadsheet",
        vendor: "CV Harmoni Solusi Kantor",
        category: "Administrasi Kantor & Data",
        location: "Bandung / Remote",
        city: "Bandung",
        type: "Kontrak",
        salary: "Rp 4.000.000 – Rp 5.000.000",
        matchScore: 88,
        skills: ["Pivot Table", "Laporan Mingguan", "Surat Menyurat"],
        applyUrl: "https://example.com/vendor/harmoni-laporan",
    },
    {
        id: "job-3",
        vendorId: "vnd-pastel",
        title: "Junior Social Media & Visual Designer",
        vendor: "Studio Pastel Kreatif",
        category: "Desain Grafis & Konten Sosial Media",
        location: "Remote (Seluruh Indonesia)",
        city: "Remote",
        type: "Kontrak",
        salary: "Rp 4.000.000 – Rp 5.200.000",
        matchScore: 89,
        skills: ["Canva / Figma", "Copywriting", "Kalender Konten"],
        applyUrl: "https://example.com/vendor/pastel-kreatif",
    },
    {
        id: "job-4",
        vendorId: "vnd-sinar",
        title: "IT Support & Web Operations Trainee",
        vendor: "PT Sinar Inovasi Teknologi",
        category: "Web & Aplikasi Digital",
        location: "Surabaya (WFO)",
        city: "Surabaya",
        type: "Magang",
        salary: "Rp 3.200.000 – Rp 4.200.000",
        matchScore: 86,
        skills: ["HTML & CSS", "Debugging Dasar", "Komunikasi Tim"],
        applyUrl: "https://example.com/vendor/sinar-inovasi",
    },
    {
        id: "job-5",
        vendorId: "vnd-niaga",
        title: "Customer Support & Admin Operasional",
        vendor: "PT Niaga Laju Bersama",
        category: "Customer Service & Operasional Bisnis",
        location: "Yogyakarta (Hybrid)",
        city: "Yogyakarta",
        type: "Penuh waktu",
        salary: "Rp 3.500.000 – Rp 4.500.000",
        matchScore: 84,
        skills: ["Komunikasi", "Email Profesional", "Spreadsheet Dasar"],
        applyUrl: "https://example.com/vendor/niaga-laju",
    },
];
