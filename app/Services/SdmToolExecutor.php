<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use ZipArchive;

class SdmToolExecutor
{
    /**
     * Katalog lowongan & vendor contoh di sisi server (anti-halusinasi).
     *
     * @var array<int, array<string, mixed>>
     */
    private const JOB_CATALOG = [
        [
            'job_id' => 'job-1',
            'vendor_id' => 'vnd-karya',
            'vendor_name' => 'PT Karya Digital Nusantara',
            'title' => 'Junior Front-End Web Developer',
            'category' => 'Web & Aplikasi Digital',
            'city' => 'Jakarta',
            'location' => 'Jakarta Selatan (Hybrid)',
            'type' => 'Penuh waktu',
            'salary' => 'Rp 4.500.000 – Rp 6.000.000',
            'skills' => ['HTML5 Semantik', 'CSS Layout & Responsif', 'JavaScript ES6 & DOM', 'Git & Kolaborasi Tim'],
        ],
        [
            'job_id' => 'job-7',
            'vendor_id' => 'vnd-karya',
            'vendor_name' => 'PT Karya Digital Nusantara',
            'title' => 'Magang UI & Layout Web',
            'category' => 'Web & Aplikasi Digital',
            'city' => 'Jakarta',
            'location' => 'Jakarta Selatan (Hybrid)',
            'type' => 'Magang',
            'salary' => 'Rp 2.200.000 – Rp 3.000.000',
            'skills' => ['HTML5 Semantik', 'CSS Layout & Responsif'],
        ],
        [
            'job_id' => 'job-2',
            'vendor_id' => 'vnd-harmoni',
            'vendor_name' => 'CV Harmoni Solusi Kantor',
            'title' => 'Staff Administrasi & Data Entry',
            'category' => 'Administrasi Kantor & Data',
            'city' => 'Bandung',
            'location' => 'Bandung (WFO)',
            'type' => 'Penuh waktu',
            'salary' => 'Rp 3.800.000 – Rp 4.800.000',
            'skills' => ['Surat Menyurat & Arsip Digital', 'Rumus Excel (IF, VLOOKUP/XLOOKUP)', 'Pivot Table & Laporan Mingguan'],
        ],
        [
            'job_id' => 'job-3',
            'vendor_id' => 'vnd-pastel',
            'vendor_name' => 'Studio Pastel Kreatif',
            'title' => 'Junior Social Media & Visual Designer',
            'category' => 'Desain Grafis & Konten Sosial Media',
            'city' => 'Remote',
            'location' => 'Remote (Seluruh Indonesia)',
            'type' => 'Kontrak',
            'salary' => 'Rp 4.000.000 – Rp 5.200.000',
            'skills' => ['Tipografi, Warna & Hierarki Visual', 'Desain Feed & Carousel (Canva/Figma)', 'Copywriting Singkat & Kalender Konten'],
        ],
        [
            'job_id' => 'job-4',
            'vendor_id' => 'vnd-sinar',
            'vendor_name' => 'PT Sinar Inovasi Teknologi',
            'title' => 'IT Support & Web Operations Trainee',
            'category' => 'Web & Aplikasi Digital',
            'city' => 'Surabaya',
            'location' => 'Surabaya (WFO)',
            'type' => 'Magang',
            'salary' => 'Rp 3.200.000 – Rp 4.200.000',
            'skills' => ['HTML5 Semantik', 'CSS Layout & Responsif', 'Debugging Browser'],
        ],
        [
            'job_id' => 'job-5',
            'vendor_id' => 'vnd-niaga',
            'vendor_name' => 'PT Niaga Laju Bersama',
            'title' => 'Customer Support & Admin Operasional',
            'category' => 'Customer Service & Operasional Bisnis',
            'city' => 'Yogyakarta',
            'location' => 'Yogyakarta (Hybrid)',
            'type' => 'Penuh waktu',
            'salary' => 'Rp 3.500.000 – Rp 4.500.000',
            'skills' => ['Komunikasi Empatik & Standar Layanan', 'Penanganan Keluhan & Eskalasi Tiket', 'Pencatatan Transaksi & Spreadsheet'],
        ],
    ];

    /**
     * Skill acuan per bidang untuk perhitungan gap skill.
     *
     * @var array<string, array<int, string>>
     */
    private const TRACK_REQUIRED_SKILLS = [
        'Web & Aplikasi Digital' => [
            'HTML5 Semantik',
            'CSS Layout & Responsif',
            'JavaScript ES6 & DOM',
            'Git & Kolaborasi Tim',
            'Mini Proyek Portofolio',
        ],
        'Administrasi Kantor & Data' => [
            'Surat Menyurat & Arsip Digital',
            'Rumus Excel (IF, VLOOKUP/XLOOKUP)',
            'Pivot Table & Laporan Mingguan',
            'Manajemen Jadwal & Notulensi',
            'Tes Kecepatan & Ketelitian Data',
        ],
        'Desain Grafis & Konten Sosial Media' => [
            'Tipografi, Warna & Hierarki Visual',
            'Desain Feed & Carousel (Canva/Figma)',
            'Copywriting Singkat & Kalender Konten',
            'Eksekusi Brief Klien & Revisi',
            'Portofolio Visual & Pitching',
        ],
        'Customer Service & Operasional Bisnis' => [
            'Komunikasi Empatik & Standar Layanan',
            'Penanganan Keluhan & Eskalasi Tiket',
            'Pencatatan Transaksi & Spreadsheet',
            'Koordinasi Gudang / Pengiriman',
            'Simulasi Roleplay Layanan Pelanggan',
        ],
    ];

    public function __construct(
        private readonly PortfolioDraftService $portfolioDraftService,
    ) {}

    /**
     * Jalankan tool PHP asli sesuai nama tool yang diminta Gemini.
     *
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    public function execute(int $userId, string $toolName, array $args = []): array
    {
        return match ($toolName) {
            'ambil_hasil_survei' => $this->ambilHasilSurvei($userId, $args),
            'simpan_jawaban_survei' => $this->simpanJawabanSurvei($userId, $args),
            'cari_lowongan' => $this->cariLowongan($args),
            'hitung_gap_skill' => $this->hitungGapSkill($userId, $args),
            'simpan_roadmap' => $this->simpanRoadmap($userId, $args),
            'susun_draf_portofolio' => $this->susunDrafPortofolio($userId, $args),
            'buat_file_word' => $this->buatFileWord($userId, $args),
            'kirim_data_vendor' => $this->kirimDataVendor($userId, $args),
            default => throw new RuntimeException("Tool tidak dikenal: {$toolName}", 400),
        };
    }

    /**
     * Susun pratinjau terstruktur untuk kartu persetujuan Human-in-the-Loop.
     *
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    public function buildApprovalPreview(int $userId, string $toolName, array $args = []): array
    {
        $biodata = $this->getUserBiodata($userId);

        if ($toolName === 'simpan_roadmap') {
            $nextVersion = ((int) DB::table('sdm_roadmaps')->where('user_id', $userId)->max('version')) + 1;
            $levels = is_array($args['levels'] ?? null) ? $args['levels'] : [];

            return [
                'title' => "Simpan Roadmap Versi v{$nextVersion}?",
                'tool_name' => $toolName,
                'what_will_be_done' => sprintf(
                    'Menyimpan roadmap baru versi v%d (%d level) untuk target "%s" di bidang %s.',
                    $nextVersion,
                    count($levels),
                    (string) ($args['career_goal'] ?? 'Target Karier'),
                    (string) ($args['track_name'] ?? 'Umum'),
                ),
                'reason' => (string) ($args['revision_note'] ?? 'Disusun berdasarkan hasil survei dan analisis kekurangan skill pengguna.'),
                'data_used' => [
                    'Biodata pengguna: '.$biodata['name'].' ('.$biodata['email'].')',
                    'Target posisi: '.(string) ($args['career_goal'] ?? '-'),
                    'Total level: '.count($levels).' level',
                ],
                'impact' => "Roadmap versi v{$nextVersion} akan menjadi roadmap aktif di database (versi sebelumnya tetap tersimpan di riwayat).",
                'raw_args' => $args,
            ];
        }

        if ($toolName === 'buat_file_word') {
            $projectsCount = DB::table('sdm_portfolios')->where('user_id', $userId)->count();

            return [
                'title' => 'Buat File Portofolio Word (.docx)?',
                'tool_name' => $toolName,
                'what_will_be_done' => sprintf(
                    'Membuat file .docx berjudul "%s" menggunakan biodata asli dari database (%s, %s, HP: %s) dan %d projek nyata.',
                    (string) ($args['document_title'] ?? 'Portofolio Siap Kerja'),
                    $biodata['name'],
                    $biodata['email'],
                    $biodata['phone'],
                    $projectsCount,
                ),
                'reason' => 'Memastikan dokumen Word hanya memakai data asli pengguna dari database tanpa biodata atau projek karangan AI.',
                'data_used' => [
                    'Nama: '.$biodata['name'],
                    'Email: '.$biodata['email'],
                    'HP: '.$biodata['phone'],
                    'Jumlah projek nyata di database: '.$projectsCount,
                ],
                'impact' => 'File .docx akan disimpan di storage/app/public/portfolios dan tautan unduhannya dicatat di database.',
                'raw_args' => $args,
            ];
        }

        if ($toolName === 'kirim_data_vendor') {
            $job = $this->findJobById((string) ($args['job_id'] ?? ''));

            return [
                'title' => 'Kirim Data Lamaran ke Vendor?',
                'tool_name' => $toolName,
                'what_will_be_done' => sprintf(
                    'Mengirimkan data profil %s (%s) untuk posisi "%s" ke vendor %s.',
                    $biodata['name'],
                    $biodata['email'],
                    $job['title'] ?? (string) ($args['job_id'] ?? 'Lowongan'),
                    $job['vendor_name'] ?? (string) ($args['vendor_id'] ?? 'Vendor'),
                ),
                'reason' => 'Pengiriman lamaran ke pihak eksternal/vendor wajib mendapatkan persetujuan eksplisit pengguna.',
                'data_used' => [
                    'Nama: '.$biodata['name'],
                    'Email: '.$biodata['email'],
                    'HP: '.$biodata['phone'],
                    'Catatan lamaran: '.(string) ($args['cover_note'] ?? '-'),
                ],
                'impact' => 'Data lamaran dicatat di tabel sdm_vendor_applications dengan status submitted.',
                'raw_args' => $args,
            ];
        }

        return [
            'title' => "Setujui aksi {$toolName}?",
            'tool_name' => $toolName,
            'what_will_be_done' => "Menjalankan tool {$toolName}.",
            'reason' => 'Tool berdampak memerlukan persetujuan pengguna.',
            'data_used' => [],
            'impact' => 'Perubahan akan disimpan ke database.',
            'raw_args' => $args,
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function ambilHasilSurvei(int $userId, array $args): array
    {
        $biodata = $this->getUserBiodata($userId);
        $latest = DB::table('sdm_surveys')
            ->where('user_id', $userId)
            ->orderByDesc('id')
            ->first();

        $historyCount = ! empty($args['include_history'])
            ? DB::table('sdm_surveys')->where('user_id', $userId)->count()
            : null;

        if (! $latest) {
            return [
                'found' => false,
                'biodata' => $biodata,
                'message' => 'Pengguna belum memiliki data survei di database.',
                'history_count' => $historyCount,
            ];
        }

        $skills = json_decode((string) ($latest->skills ?? '[]'), true);

        return [
            'found' => true,
            'biodata' => $biodata,
            'survey' => [
                'id' => $latest->id,
                'background' => $latest->background,
                'major' => $latest->major,
                'interest' => $latest->interest,
                'skills' => is_array($skills) ? $skills : [],
                'career_goal' => $latest->career_goal,
                'weekly_hours' => $latest->weekly_hours,
                'created_at' => $latest->created_at,
            ],
            'history_count' => $historyCount,
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function simpanJawabanSurvei(int $userId, array $args): array
    {
        $skills = is_array($args['skills'] ?? null)
            ? array_values(array_filter($args['skills'], static fn ($s): bool => is_string($s) && trim($s) !== ''))
            : [];

        $now = now();
        $id = DB::table('sdm_surveys')->insertGetId([
            'user_id' => $userId,
            'phone' => isset($args['phone']) ? trim((string) $args['phone']) : null,
            'background' => isset($args['background']) ? trim((string) $args['background']) : 'Peserta Naikelas',
            'major' => isset($args['major']) ? trim((string) $args['major']) : null,
            'interest' => trim((string) ($args['interest'] ?? 'Web & Aplikasi Digital')),
            'skills' => json_encode($skills, JSON_UNESCAPED_UNICODE),
            'career_goal' => trim((string) ($args['career_goal'] ?? 'Talenta Siap Kerja')),
            'weekly_hours' => trim((string) ($args['weekly_hours'] ?? '6–10 jam / minggu (Seimbang)')),
            'raw_answers' => json_encode($args, JSON_UNESCAPED_UNICODE),
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return [
            'saved' => true,
            'survey_id' => $id,
            'interest' => trim((string) ($args['interest'] ?? 'Web & Aplikasi Digital')),
            'career_goal' => trim((string) ($args['career_goal'] ?? 'Talenta Siap Kerja')),
            'skills_count' => count($skills),
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function cariLowongan(array $args): array
    {
        $category = mb_strtolower(trim((string) ($args['category'] ?? '')));
        $city = mb_strtolower(trim((string) ($args['city'] ?? '')));
        $keyword = mb_strtolower(trim((string) ($args['keyword'] ?? '')));

        $results = array_values(array_filter(self::JOB_CATALOG, static function (array $job) use ($category, $city, $keyword): bool {
            if ($category !== '' && $category !== 'semua' && ! str_contains(mb_strtolower($job['category']), $category)) {
                return false;
            }
            if ($city !== '' && $city !== 'semua' && ! str_contains(mb_strtolower($job['city']), $city) && ! str_contains(mb_strtolower($job['location']), $city)) {
                return false;
            }
            if ($keyword !== '') {
                $haystack = mb_strtolower($job['title'].' '.$job['category'].' '.implode(' ', $job['skills']));
                if (! str_contains($haystack, $keyword)) {
                    return false;
                }
            }

            return true;
        }));

        if ($results === []) {
            $results = array_slice(self::JOB_CATALOG, 0, 3);
        }

        return [
            'total' => count($results),
            'is_sample_data' => true,
            'jobs' => $results,
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function hitungGapSkill(int $userId, array $args): array
    {
        $latestSurvey = DB::table('sdm_surveys')
            ->where('user_id', $userId)
            ->orderByDesc('id')
            ->first();

        $userSkills = $latestSurvey
            ? (json_decode((string) ($latestSurvey->skills ?? '[]'), true) ?: [])
            : [];

        $requestedTrack = trim((string) ($args['track_name'] ?? ($latestSurvey->interest ?? 'Web & Aplikasi Digital')));
        $resolvedTrack = $this->resolveTrackKey($requestedTrack);
        $requiredSkills = self::TRACK_REQUIRED_SKILLS[$resolvedTrack];

        $owned = [];
        $missing = [];
        $normalizedUser = array_map(static fn ($s): string => mb_strtolower((string) $s), $userSkills);

        foreach ($requiredSkills as $req) {
            $reqLower = mb_strtolower($req);
            $matched = false;
            foreach ($normalizedUser as $uSkill) {
                if ($uSkill === '' || str_contains($uSkill, 'belum ada')) {
                    continue;
                }
                if (
                    str_contains($reqLower, $uSkill)
                    || str_contains($uSkill, $reqLower)
                    || (str_contains($reqLower, 'html') && str_contains($uSkill, 'html'))
                    || (str_contains($reqLower, 'css') && str_contains($uSkill, 'css'))
                    || (str_contains($reqLower, 'excel') && str_contains($uSkill, 'excel'))
                    || (str_contains($reqLower, 'arsip') && str_contains($uSkill, 'office'))
                    || (str_contains($reqLower, 'canva') && (str_contains($uSkill, 'canva') || str_contains($uSkill, 'figma')))
                    || (str_contains($reqLower, 'komunikasi') && str_contains($uSkill, 'komunikasi'))
                ) {
                    $matched = true;
                    break;
                }
            }

            if ($matched) {
                $owned[] = $req;
            } else {
                $missing[] = $req;
            }
        }

        $matchPercent = count($requiredSkills) > 0
            ? (int) round((count($owned) / count($requiredSkills)) * 100)
            : 0;
        $matchPercent = max(25, min(100, $matchPercent === 0 ? 28 : $matchPercent));

        return [
            'track_name' => $resolvedTrack,
            'target_role' => trim((string) ($args['target_role'] ?? ($latestSurvey->career_goal ?? $resolvedTrack))),
            'match_percent' => $matchPercent,
            'required_skills' => $requiredSkills,
            'owned_skills' => $owned,
            'missing_skills' => $missing,
        ];
    }

    /**
     * Simpan roadmap dengan versioning otomatis (v1, v2, v3, ...).
     *
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function simpanRoadmap(int $userId, array $args): array
    {
        $levels = is_array($args['levels'] ?? null) ? array_values($args['levels']) : [];
        if ($levels === []) {
            throw new RuntimeException('Daftar level roadmap tidak boleh kosong.', 422);
        }

        $now = now();

        $result = DB::transaction(function () use ($userId, $args, $levels, $now): array {
            $nextVersion = ((int) DB::table('sdm_roadmaps')->where('user_id', $userId)->max('version')) + 1;

            DB::table('sdm_roadmaps')
                ->where('user_id', $userId)
                ->where('is_active', true)
                ->update(['is_active' => false, 'updated_at' => $now]);

            $id = DB::table('sdm_roadmaps')->insertGetId([
                'user_id' => $userId,
                'version' => $nextVersion,
                'track_name' => trim((string) ($args['track_name'] ?? 'Web & Aplikasi Digital')),
                'career_goal' => trim((string) ($args['career_goal'] ?? 'Talenta Siap Kerja')),
                'weekly_hours' => trim((string) ($args['weekly_hours'] ?? '6–10 jam / minggu (Seimbang)')),
                'total_weeks' => max(1, (int) ($args['total_weeks'] ?? 8)),
                'summary' => isset($args['summary']) ? trim((string) $args['summary']) : null,
                'revision_note' => isset($args['revision_note']) ? trim((string) $args['revision_note']) : null,
                'levels' => json_encode($levels, JSON_UNESCAPED_UNICODE),
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            return [
                'saved' => true,
                'roadmap_id' => $id,
                'version' => $nextVersion,
                'version_label' => "v{$nextVersion}",
                'levels_count' => count($levels),
                'career_goal' => trim((string) ($args['career_goal'] ?? 'Talenta Siap Kerja')),
            ];
        });

        return $result;
    }

    /**
     * Susun draf portofolio tervalidasi (JSON skills + projects) dari data nyata pengguna.
     *
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function susunDrafPortofolio(int $userId, array $args): array
    {
        $biodata = $this->getUserBiodata($userId);
        $latestSurvey = DB::table('sdm_surveys')->where('user_id', $userId)->orderByDesc('id')->first();
        $knownSkills = $latestSurvey ? (json_decode((string) ($latestSurvey->skills ?? '[]'), true) ?: []) : [];
        $realProjects = $this->getRealUserProjects($userId);

        $draft = $this->portfolioDraftService->generateDraft([
            'target_role' => (string) ($args['target_role'] ?? ($latestSurvey->career_goal ?? 'Talenta Siap Kerja')),
            'track_name' => (string) ($latestSurvey->interest ?? 'Web & Aplikasi Digital'),
            'focus_note' => (string) ($args['focus_note'] ?? ''),
            'known_skills' => $knownSkills,
            'real_projects' => $realProjects,
        ]);

        return [
            'biodata_source' => 'database_php',
            'biodata' => $biodata,
            'draft' => $draft,
            'real_projects_count' => count($realProjects),
        ];
    }

    /**
     * Buat file Microsoft Word (.docx) valid memakai ZipArchive dengan biodata & projek NYATA dari DB.
     *
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function buatFileWord(int $userId, array $args): array
    {
        if (! class_exists(ZipArchive::class)) {
            throw new RuntimeException('Ekstensi PHP ZipArchive tidak tersedia untuk membuat file .docx.', 500);
        }

        // Data tetap/biodata & projek ASLI wajib diambil lewat PHP dari database (anti-halusinasi)
        $biodata = $this->getUserBiodata($userId);
        $realProjects = $this->getRealUserProjects($userId);
        $latestSurvey = DB::table('sdm_surveys')->where('user_id', $userId)->orderByDesc('id')->first();

        $documentTitle = trim((string) ($args['document_title'] ?? 'Portofolio Siap Kerja - '.$biodata['name']));
        $targetRole = trim((string) ($args['target_role'] ?? ($latestSurvey->career_goal ?? 'Talenta Siap Kerja')));

        $skills = is_array($args['skills'] ?? null) && $args['skills'] !== []
            ? array_values(array_filter($args['skills'], static fn ($s): bool => is_string($s) && trim($s) !== ''))
            : ($latestSurvey ? (json_decode((string) ($latestSurvey->skills ?? '[]'), true) ?: []) : []);

        $relativePath = sprintf('portfolios/portofolio-user-%d-%s.docx', $userId, now()->format('Ymd-His'));
        $absolutePath = Storage::disk('public')->path($relativePath);
        $dir = dirname($absolutePath);

        if (! is_dir($dir) && ! mkdir($dir, 0775, true) && ! is_dir($dir)) {
            throw new RuntimeException('Gagal membuat direktori penyimpanan portofolio.', 500);
        }

        $this->writeValidDocxFile($absolutePath, [
            'document_title' => $documentTitle,
            'target_role' => $targetRole,
            'biodata' => $biodata,
            'skills' => $skills,
            'projects' => $realProjects,
        ]);

        $now = now();
        $portfolioId = DB::table('sdm_portfolios')->insertGetId([
            'user_id' => $userId,
            'title' => $documentTitle,
            'track_name' => (string) ($latestSurvey->interest ?? 'Umum'),
            'artifact_type' => 'docx',
            'artifact_url' => Storage::disk('public')->url($relativePath),
            'description' => "Dokumen portofolio .docx untuk target {$targetRole} (dibuat dari data asli database).",
            'skills' => json_encode($skills, JSON_UNESCAPED_UNICODE),
            'projects' => json_encode($realProjects, JSON_UNESCAPED_UNICODE),
            'docx_path' => $relativePath,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return [
            'created' => true,
            'portfolio_id' => $portfolioId,
            'file_path' => 'storage/app/public/'.$relativePath,
            'download_url' => Storage::disk('public')->url($relativePath),
            'biodata_used' => $biodata,
            'projects_included' => count($realProjects),
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function kirimDataVendor(int $userId, array $args): array
    {
        $biodata = $this->getUserBiodata($userId);
        $job = $this->findJobById((string) ($args['job_id'] ?? ''));

        $vendorId = (string) ($args['vendor_id'] ?? ($job['vendor_id'] ?? 'vnd-unknown'));
        $vendorName = $job['vendor_name'] ?? $vendorId;
        $jobId = (string) ($args['job_id'] ?? 'job-custom');
        $jobTitle = $job['title'] ?? 'Posisi Lowongan';
        $coverNote = trim((string) ($args['cover_note'] ?? 'Saya tertarik melamar posisi ini sesuai kompetensi roadmap saya.'));

        $payload = [
            'biodata' => $biodata,
            'cover_note' => $coverNote,
            'submitted_at' => now()->toIso8601String(),
        ];

        $now = now();
        $applicationId = DB::table('sdm_vendor_applications')->insertGetId([
            'user_id' => $userId,
            'vendor_id' => $vendorId,
            'vendor_name' => $vendorName,
            'job_id' => $jobId,
            'job_title' => $jobTitle,
            'submitted_payload' => json_encode($payload, JSON_UNESCAPED_UNICODE),
            'status' => 'submitted',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return [
            'submitted' => true,
            'application_id' => $applicationId,
            'vendor_name' => $vendorName,
            'job_title' => $jobTitle,
            'applicant' => $biodata,
        ];
    }

    /**
     * Ambil biodata nyata pengguna langsung dari database PHP (`users` + `sdm_surveys`).
     *
     * @return array{name: string, email: string, phone: string}
     */
    private function getUserBiodata(int $userId): array
    {
        $user = User::query()->find($userId);
        $latestPhone = DB::table('sdm_surveys')
            ->where('user_id', $userId)
            ->whereNotNull('phone')
            ->orderByDesc('id')
            ->value('phone');

        return [
            'name' => $user?->name ?? 'Peserta Naikelas',
            'email' => $user?->email ?? '-',
            'phone' => is_string($latestPhone) && trim($latestPhone) !== '' ? trim($latestPhone) : 'Belum diisi',
        ];
    }

    /**
     * Ambil daftar projek asli milik pengguna dari tabel `sdm_portfolios`.
     *
     * @return array<int, array{title: string, description: string, artifact_url: string, track_name: string}>
     */
    private function getRealUserProjects(int $userId): array
    {
        $rows = DB::table('sdm_portfolios')
            ->where('user_id', $userId)
            ->where('artifact_type', '!=', 'docx')
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        $projects = [];
        foreach ($rows as $row) {
            $projects[] = [
                'title' => (string) $row->title,
                'description' => (string) ($row->description ?? ''),
                'artifact_url' => (string) ($row->artifact_url ?? ''),
                'track_name' => (string) ($row->track_name ?? ''),
            ];
        }

        return $projects;
    }

    private function resolveTrackKey(string $input): string
    {
        $lower = mb_strtolower($input);
        if (str_contains($lower, 'admin') || str_contains($lower, 'excel') || str_contains($lower, 'data')) {
            return 'Administrasi Kantor & Data';
        }
        if (str_contains($lower, 'desain') || str_contains($lower, 'konten') || str_contains($lower, 'sosial')) {
            return 'Desain Grafis & Konten Sosial Media';
        }
        if (str_contains($lower, 'customer') || str_contains($lower, 'cs') || str_contains($lower, 'operasional')) {
            return 'Customer Service & Operasional Bisnis';
        }

        return 'Web & Aplikasi Digital';
    }

    /**
     * @return array<string, mixed>|null
     */
    private function findJobById(string $jobId): ?array
    {
        foreach (self::JOB_CATALOG as $job) {
            if ($job['job_id'] === $jobId) {
                return $job;
            }
        }

        return null;
    }

    /**
     * Tulis arsip OpenXML `.docx` valid secara native dengan PHP ZipArchive.
     *
     * @param  array{
     *     document_title: string,
     *     target_role: string,
     *     biodata: array{name: string, email: string, phone: string},
     *     skills: array<int, string>,
     *     projects: array<int, array{title: string, description: string, artifact_url: string, track_name: string}>
     * }  $data
     */
    private function writeValidDocxFile(string $absolutePath, array $data): void
    {
        $lines = [
            $data['document_title'],
            'Target Posisi: '.$data['target_role'],
            '',
            'BIODATA (Data Asli Database)',
            'Nama  : '.$data['biodata']['name'],
            'Email : '.$data['biodata']['email'],
            'HP    : '.$data['biodata']['phone'],
            '',
            'KETERAMPILAN',
        ];

        if ($data['skills'] === []) {
            $lines[] = '- Belum ada daftar keterampilan tercatat.';
        } else {
            foreach ($data['skills'] as $skill) {
                $lines[] = '- '.$skill;
            }
        }

        $lines[] = '';
        $lines[] = 'DAFTAR PROJEK ASLI';

        if ($data['projects'] === []) {
            $lines[] = '- Belum ada projek tersimpan di database.';
        } else {
            foreach ($data['projects'] as $index => $project) {
                $num = $index + 1;
                $lines[] = "{$num}. {$project['title']}";
                if ($project['description'] !== '') {
                    $lines[] = '   Deskripsi: '.$project['description'];
                }
                if ($project['artifact_url'] !== '') {
                    $lines[] = '   Tautan: '.$project['artifact_url'];
                }
            }
        }

        $paragraphsXml = '';
        foreach ($lines as $i => $line) {
            $escaped = htmlspecialchars($line, ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $isTitle = $i === 0;
            $rPr = $isTitle ? '<w:rPr><w:b/><w:sz w:val="32"/></w:rPr>' : '';
            $paragraphsXml .= '<w:p><w:r>'.$rPr.'<w:t xml:space="preserve">'.$escaped.'</w:t></w:r></w:p>';
        }

        $documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            .'<w:body>'.$paragraphsXml.'<w:sectPr/></w:body>'
            .'</w:document>';

        $contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            .'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            .'<Default Extension="xml" ContentType="application/xml"/>'
            .'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            .'</Types>';

        $relsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            .'</Relationships>';

        $zip = new ZipArchive;
        if ($zip->open($absolutePath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException('Gagal membuat arsip file .docx.', 500);
        }

        $zip->addFromString('[Content_Types].xml', $contentTypesXml);
        $zip->addFromString('_rels/.rels', $relsXml);
        $zip->addFromString('word/document.xml', $documentXml);
        $zip->close();
    }
}
