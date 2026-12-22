<?php

namespace App\Services\Agent\Tools;

class SusunRoadmap
{
    private const TRACK_CONFIGS = [
        'Web & Aplikasi Digital' => [
            'targetRole' => 'Junior Front-End Web Developer',
            'levels' => [
                ['level' => 1, 'title' => 'Fondasi Struktur Web & Etika Kerja Digital', 'targetSkills' => ['HTML5 Semantik', 'Struktur Dokumen', 'Etika Kerja Tim'], 'baseWeeks' => 2, 'description' => 'Membangun fondasi struktur halaman web yang rapi dan kebiasaan komunikasi kerja profesional.', 'kokoReason' => 'Koko menyarankan mulai dari sini agar pondasi struktur web kuat sebelum masuk ke tampilan dan kode interaktif.'],
                ['level' => 2, 'title' => 'Tata Letak Responsif (Mobile-First CSS)', 'targetSkills' => ['Flexbox & Grid', 'Desain Responsif HP', 'Tipografi & Kontras'], 'baseWeeks' => 2, 'description' => 'Membuat antarmuka yang nyaman dipakai di layar HP maupun desktop tanpa berantakan.', 'kokoReason' => 'Sebagian besar lowongan Junior Front-End menguji kemampuan merapikan tampilan di layar HP terlebih dahulu.'],
                ['level' => 3, 'title' => 'Logika JavaScript Dasar & Interaksi Pengguna', 'targetSkills' => ['JavaScript ES6', 'Manipulasi DOM', 'Validasi Form'], 'baseWeeks' => 3, 'description' => 'Menghidupkan tombol, formulir, filter data, dan umpan balik pengguna secara langsung di browser.', 'kokoReason' => 'Skill JavaScript dasar adalah pembeda utama antara pelamar yang hanya bisa desain statis dan yang siap kerja.'],
                ['level' => 4, 'title' => 'Alur Kerja Git, Debugging & Mini Proyek Nyata', 'targetSkills' => ['Git & GitHub', 'Debugging Browser', 'Mini App Portofolio'], 'baseWeeks' => 2, 'description' => 'Mengelola versi kode secara rapi dan menyusun satu proyek mini yang bisa ditunjukkan ke rekruter.', 'kokoReason' => 'Perusahaan hampir selalu menanyakan link proyek nyata dan kebiasaan memakai Git saat tes awal.'],
                ['level' => 5, 'title' => 'Simulasi Tes Teknis & Kesiapan Wawancara', 'targetSkills' => ['CV ATS-Friendly', 'Presentasi Proyek', 'Simulasi Interview'], 'baseWeeks' => 1, 'description' => 'Merapikan CV, melatih cara menjelaskan proses kerja, dan menghadapi wawancara kerja pertama.', 'kokoReason' => 'Banyak kandidat punya skill bagus tapi gugur saat wawancara karena belum latihan menjelaskan hasil kerjanya.'],
            ],
        ],
        'Administrasi Kantor & Data' => [
            'targetRole' => 'Staff Administrasi & Data Entry',
            'levels' => [
                ['level' => 1, 'title' => 'Dasar Administrasi & Pengarsipan Digital', 'targetSkills' => ['Surat Menyurat Resmi', 'Pengarsipan Digital', 'Google Workspace'], 'baseWeeks' => 2, 'description' => 'Menguasai standar dokumen kantor harian, penamaan folder rapi, dan pengelolaan berkas digital.', 'kokoReason' => 'Koko menempatkan ini di awal karena kerapian arsip adalah tugas harian pertama staf admin baru.'],
                ['level' => 2, 'title' => 'Spreadsheet & Rumus Excel Praktis', 'targetSkills' => ['Rumus IF & SUMIF', 'VLOOKUP / XLOOKUP', 'Validasi Data'], 'baseWeeks' => 2, 'description' => 'Mengolah data absensi, inventaris, dan rekap transaksi dengan cepat dan minim kesalahan.', 'kokoReason' => 'Lebih dari 80% tes praktik lowongan staf admin menguji rumus pencarian dan rekap data di Excel.'],
                ['level' => 3, 'title' => 'Pivot Table & Penyusunan Laporan Mingguan', 'targetSkills' => ['Pivot Table', 'Grafik Ringkas', 'Laporan Operasional'], 'baseWeeks' => 2, 'description' => 'Mengubah tabel mentah menjadi laporan ringkas yang mudah dibaca pimpinan.', 'kokoReason' => 'Kemampuan merangkum data mentah menjadi laporan rapi membuatmu menonjol dibanding pelamar pemula lain.'],
                ['level' => 4, 'title' => 'Korespondensi Email, Jadwal & Notulensi Rapat', 'targetSkills' => ['Email Profesional', 'Notulensi Rapat', 'Koordinasi Tim'], 'baseWeeks' => 2, 'description' => 'Melatih ketelitian mengatur kalender tim, mencatat hasil rapat, dan menulis email kerja yang sopan.', 'kokoReason' => 'Staf admin menjadi penghubung antar-divisi sehingga kejelasan tulisan dan ketepatan jadwal sangat dinilai.'],
                ['level' => 5, 'title' => 'Simulasi Tes Praktik Admin & Wawancara', 'targetSkills' => ['Tes Kecepatan Data', 'CV Siap Kerja', 'Simulasi Interview'], 'baseWeeks' => 1, 'description' => 'Latihan studi kasus tes Excel berbatas waktu serta persiapan menjawab pertanyaan HRD.', 'kokoReason' => 'Latihan simulasi membantu kamu tetap tenang dan teliti saat menghadapi tes praktik perusahaan.'],
            ],
        ],
        'Desain Grafis & Konten Sosial Media' => [
            'targetRole' => 'Junior Social Media & Visual Designer',
            'levels' => [
                ['level' => 1, 'title' => 'Prinsip Desain Visual & Hierarki Informasi', 'targetSkills' => ['Tipografi & Warna', 'Hierarki Visual', 'Canva / Figma Dasar'], 'baseWeeks' => 2, 'description' => 'Memahami cara menyusun visual yang bersih, terbaca jelas di layar HP, dan sesuai karakter brand.', 'kokoReason' => 'Koko menyarankan menguasai dasar hierarki visual dulu agar desainmu langsung terlihat rapi tanpa ramai.'],
                ['level' => 2, 'title' => 'Produksi Konten Feed, Story & Carousel', 'targetSkills' => ['Desain Carousel', 'Konsistensi Template', 'Ekspor Aset Siap Tayang'], 'baseWeeks' => 2, 'description' => 'Membuat seri konten visual siap tayang untuk Instagram, TikTok, dan LinkedIn.', 'kokoReason' => 'Format carousel dan konten berseri adalah tugas paling rutin untuk posisi junior desain konten.'],
                ['level' => 3, 'title' => 'Copywriting Singkat & Kalender Konten', 'targetSkills' => ['Copywriting Singkat', 'Kalender Konten', 'Riset Audiens'], 'baseWeeks' => 2, 'description' => 'Menyusun pesan singkat yang jelas dan menjadwalkan publikasi mingguan secara teratur.', 'kokoReason' => 'Banyak perusahaan kecil-menengah mencari desainer yang juga mampu merapikan teks caption dan jadwal.'],
                ['level' => 4, 'title' => 'Studi Kasus Brief Klien & Revisi Terstruktur', 'targetSkills' => ['Membaca Brief', 'Manajemen Revisi', 'Portofolio PDF/Link'], 'baseWeeks' => 2, 'description' => 'Mengerjakan simulasi brief bisnis nyata dari awal hingga menyusunnya menjadi studi kasus portofolio.', 'kokoReason' => 'Di dunia kerja nyata, kemampuan memahami brief dan merespons revisi sama pentingnya dengan estetika.'],
                ['level' => 5, 'title' => 'Personal Branding & Presentasi Portofolio', 'targetSkills' => ['CV Kreatif', 'Pitching Karya', 'Wawancara Kreatif'], 'baseWeeks' => 1, 'description' => 'Melatih cara menjelaskan alasan di balik pilihan desainmu saat wawancara kerja.', 'kokoReason' => 'Rekruter kreatif ingin mendengar proses berpikirmu, bukan hanya melihat gambar hasil akhirnya.'],
            ],
        ],
        'Customer Service & Operasional Bisnis' => [
            'targetRole' => 'Customer Support & Admin Operasional',
            'levels' => [
                ['level' => 1, 'title' => 'Dasar Komunikasi Layanan & Etika Respons', 'targetSkills' => ['Bahasa Sopan & Jelas', 'Empati Pelanggan', 'Template Balasan'], 'baseWeeks' => 2, 'description' => 'Menyusun balasan chat dan telepon yang cepat dipahami, ramah, dan tidak berbelit.', 'kokoReason' => 'Kesan pertama pelanggan ditentukan oleh kejelasan dan ketenangan respons awalmu.'],
                ['level' => 2, 'title' => 'Penanganan Keluhan & Sistem Tiket', 'targetSkills' => ['Klarifikasi Masalah', 'Eskalasi Tiket', 'Pencatatan Kasus'], 'baseWeeks' => 2, 'description' => 'Mempelajari alur menangani komplain pelanggan dengan tenang hingga tuntas.', 'kokoReason' => 'Rekruter CS paling sering menguji bagaimana kamu tetap tenang saat menghadapi pelanggan yang kecewa.'],
                ['level' => 3, 'title' => 'Rekap Pesanan & Laporan Operasional Harian', 'targetSkills' => ['Spreadsheet Pesanan', 'Cek Status Kirim', 'Laporan Harian'], 'baseWeeks' => 2, 'description' => 'Mencatat pesanan, retur, dan laporan kendala harian dengan data yang akurat.', 'kokoReason' => 'Ketelitian pencatatan mencegah selisih stok dan mempercepat koordinasi dengan tim gudang.'],
                ['level' => 4, 'title' => 'Koordinasi Lintas Tim & Evaluasi Layanan', 'targetSkills' => ['Follow-up Internal', 'Ringkasan Masukan', 'SLA Respons'], 'baseWeeks' => 2, 'description' => 'Menjaga target waktu respons (SLA) dan menyampaikan masukan pelanggan ke tim terkait.', 'kokoReason' => 'Memahami target waktu respons membuktikan kamu siap bekerja dalam sistem operasional bisnis.'],
                ['level' => 5, 'title' => 'Simulasi Roleplay CS & Kesiapan Wawancara', 'targetSkills' => ['Roleplay Chat/Call', 'CV Operasional', 'Simulasi Interview'], 'baseWeeks' => 1, 'description' => 'Latihan skenario layanan pelanggan nyata dan persiapan wawancara kerja.', 'kokoReason' => 'Tes wawancara posisi CS hampir selalu menyertakan simulasi membalas pesan pelanggan.'],
            ],
        ],
    ];

    private AnalisisSurvei $analisis;

    public function __construct(?AnalisisSurvei $analisis = null)
    {
        $this->analisis = $analisis ?? new AnalisisSurvei;
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array<string, mixed>
     */
    public function generate(array $answers, string $revisionNote = '', int $version = 1): array
    {
        $interest = $answers['interest'] ?? 'Web & Aplikasi Digital';
        $cfg = self::TRACK_CONFIGS[$interest] ?? self::TRACK_CONFIGS['Web & Aplikasi Digital'];
        $careerGoal = $answers['careerGoal'] ?? $cfg['targetRole'];
        $weeklyHours = $answers['weeklyHours'] ?? '6–10 jam / minggu (Seimbang)';
        $isFastTrack = str_contains($weeklyHours, '11') || str_contains($weeklyHours, '15');
        $noteLower = mb_strtolower($revisionNote);
        $wantsFaster = str_contains($noteLower, 'cepat') || str_contains($noteLower, 'padat') || str_contains($noteLower, 'singkat');
        $wantsLighter = str_contains($noteLower, 'santai') || str_contains($noteLower, 'ringan') || str_contains($noteLower, 'pelan');

        $levels = [];
        foreach ($cfg['levels'] as $idx => $item) {
            $weeks = $isFastTrack ? max(1, $item['baseWeeks'] - 1) : $item['baseWeeks'];
            if ($wantsFaster) {
                $weeks = max(1, $weeks - 1);
            }
            if ($wantsLighter) {
                $weeks += 1;
            }

            $description = $item['description'];
            $kokoReason = $item['kokoReason'];

            if ($revisionNote !== '' && $idx === 0) {
                $description .= " Disesuaikan berdasarkan catatanmu: \"{$revisionNote}\".";
                $kokoReason .= ' Koko juga menyesuaikan ritme awal mengikuti masukanmu.';
            }

            $levels[] = [
                'level' => $item['level'],
                'title' => $item['title'],
                'targetSkills' => $item['targetSkills'],
                'weeks' => $weeks,
                'duration' => "{$weeks} minggu",
                'status' => $idx === 0 ? 'in_progress' : 'locked',
                'description' => $description,
                'kokoReason' => $kokoReason,
            ];
        }

        $totalWeeks = array_sum(array_column($levels, 'weeks'));
        $targetJobMatch = $this->analisis->computeTargetJobMatch($answers, $interest, 0, count($levels) * 4);

        $summary = $revisionNote !== ''
            ? "Roadmap versi v{$version} (".count($levels)." level, total ±{$totalWeeks} minggu) telah disesuaikan untuk target \"{$careerGoal}\"."
            : "Roadmap 5 level (±{$totalWeeks} minggu) khusus target \"{$careerGoal}\" berdasarkan bidang {$interest} dan waktu belajar {$weeklyHours}.";

        return [
            'version' => $version,
            'trackName' => $interest,
            'careerGoal' => $careerGoal,
            'weeklyHours' => $weeklyHours,
            'weeklyTargetSessions' => $this->analisis->weeklyTargetSessions($weeklyHours),
            'totalWeeks' => $totalWeeks,
            'revisionNote' => $revisionNote !== '' ? $revisionNote : null,
            'approved' => false,
            'summary' => $summary,
            'targetJobMatch' => $targetJobMatch,
            'levels' => $levels,
        ];
    }
}
