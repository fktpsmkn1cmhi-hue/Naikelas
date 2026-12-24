<?php

declare(strict_types=1);

namespace App\Services;

class SdmToolDefinitions
{
    public const IMPACT_TOOLS = [
        'simpan_roadmap',
        'buat_file_word',
        'kirim_data_vendor',
    ];

    public const ALLOWED_ROLES = [
        'survey',
        'analysis',
        'roadmap',
        'jobs',
        'portfolio',
    ];

    public static function isImpactTool(string $toolName): bool
    {
        return in_array($toolName, self::IMPACT_TOOLS, true);
    }

    /**
     * Daftar function declarations resmi untuk Gemini Tools API.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function all(): array
    {
        return [
            [
                'name' => 'ambil_hasil_survei',
                'description' => 'Mengambil data biodata nyata (nama, email, HP) dan hasil survei terbaru pengguna dari database Laravel.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'include_history' => [
                            'type' => 'BOOLEAN',
                            'description' => 'Sertakan jumlah riwayat survei sebelumnya jika true.',
                        ],
                    ],
                ],
            ],
            [
                'name' => 'simpan_jawaban_survei',
                'description' => 'Menyimpan jawaban survei latar belakang, jurusan, minat, skill awal, target karier, dan waktu belajar pengguna ke database.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'background' => [
                            'type' => 'STRING',
                            'description' => 'Status latar belakang, misal Siswa SMK, Siswa SMA, Fresh Graduate, atau Pencari Kerja.',
                        ],
                        'major' => [
                            'type' => 'STRING',
                            'description' => 'Jurusan atau bidang pendidikan terakhir.',
                        ],
                        'interest' => [
                            'type' => 'STRING',
                            'description' => 'Bidang minat kerja utama (Web & Aplikasi Digital, Administrasi Kantor & Data, Desain Grafis & Konten Sosial Media, atau Customer Service & Operasional Bisnis).',
                        ],
                        'skills' => [
                            'type' => 'ARRAY',
                            'items' => ['type' => 'STRING'],
                            'description' => 'Daftar keterampilan yang sudah dimiliki pengguna saat ini.',
                        ],
                        'career_goal' => [
                            'type' => 'STRING',
                            'description' => 'Target posisi karier pengguna, misal Junior Web Developer.',
                        ],
                        'weekly_hours' => [
                            'type' => 'STRING',
                            'description' => 'Estimasi jam belajar per minggu.',
                        ],
                        'phone' => [
                            'type' => 'STRING',
                            'description' => 'Nomor HP pengguna jika diberikan.',
                        ],
                    ],
                    'required' => ['interest', 'career_goal'],
                ],
            ],
            [
                'name' => 'cari_lowongan',
                'description' => 'Mencari daftar lowongan kerja dan vendor penyedia kerja berdasarkan bidang, kota, atau kata kunci.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'category' => [
                            'type' => 'STRING',
                            'description' => 'Bidang pekerjaan yang dicari (opsional).',
                        ],
                        'city' => [
                            'type' => 'STRING',
                            'description' => 'Kota atau Remote (opsional).',
                        ],
                        'keyword' => [
                            'type' => 'STRING',
                            'description' => 'Kata kunci posisi atau skill (opsional).',
                        ],
                    ],
                ],
            ],
            [
                'name' => 'hitung_gap_skill',
                'description' => 'Menghitung persentase kecocokan skill pengguna terhadap target posisi/bidang serta merinci skill yang sudah dimiliki dan yang masih kurang.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'track_name' => [
                            'type' => 'STRING',
                            'description' => 'Nama bidang target, misal Web & Aplikasi Digital.',
                        ],
                        'target_role' => [
                            'type' => 'STRING',
                            'description' => 'Nama posisi target, misal Junior Web Developer.',
                        ],
                    ],
                    'required' => ['track_name'],
                ],
            ],
            [
                'name' => 'simpan_roadmap',
                'description' => '[IMPACT TOOL] Menyimpan roadmap belajar 5 level versi baru (v1, v2, dst.) ke database untuk pengguna. Memerlukan persetujuan pengguna sebelum dieksekusi.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'track_name' => [
                            'type' => 'STRING',
                            'description' => 'Nama bidang roadmap.',
                        ],
                        'career_goal' => [
                            'type' => 'STRING',
                            'description' => 'Target posisi karier ringkas.',
                        ],
                        'weekly_hours' => [
                            'type' => 'STRING',
                            'description' => 'Estimasi waktu belajar per minggu.',
                        ],
                        'total_weeks' => [
                            'type' => 'INTEGER',
                            'description' => 'Total estimasi minggu untuk 5 level.',
                        ],
                        'summary' => [
                            'type' => 'STRING',
                            'description' => 'Ringkasan singkat roadmap.',
                        ],
                        'revision_note' => [
                            'type' => 'STRING',
                            'description' => 'Catatan alasan pembuatan atau revisi roadmap.',
                        ],
                        'levels' => [
                            'type' => 'ARRAY',
                            'description' => 'Daftar 5 level roadmap berurutan.',
                            'items' => [
                                'type' => 'OBJECT',
                                'properties' => [
                                    'level' => ['type' => 'INTEGER'],
                                    'title' => ['type' => 'STRING'],
                                    'duration' => ['type' => 'STRING'],
                                    'description' => ['type' => 'STRING'],
                                    'koko_reason' => ['type' => 'STRING'],
                                    'target_skills' => [
                                        'type' => 'ARRAY',
                                        'items' => ['type' => 'STRING'],
                                    ],
                                ],
                                'required' => ['level', 'title', 'duration', 'target_skills'],
                            ],
                        ],
                    ],
                    'required' => ['track_name', 'career_goal', 'levels'],
                ],
            ],
            [
                'name' => 'susun_draf_portofolio',
                'description' => 'Menyusun draf portofolio (hanya skills dan projects tervalidasi JSON) berbasis data asli pengguna di database tanpa mengarang biodata atau projek fiktif.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'target_role' => [
                            'type' => 'STRING',
                            'description' => 'Posisi target untuk menyesuaikan fokus penulisan draf portofolio.',
                        ],
                        'focus_note' => [
                            'type' => 'STRING',
                            'description' => 'Catatan fokus tambahan dari pengguna (opsional).',
                        ],
                    ],
                ],
            ],
            [
                'name' => 'buat_file_word',
                'description' => '[IMPACT TOOL] Membuat file portofolio Microsoft Word (.docx) dari biodata nyata pengguna (nama, email, HP) dan daftar projek asli di database. Memerlukan persetujuan pengguna sebelum dieksekusi.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'document_title' => [
                            'type' => 'STRING',
                            'description' => 'Judul dokumen portofolio Word.',
                        ],
                        'target_role' => [
                            'type' => 'STRING',
                            'description' => 'Target posisi kerja yang tercantum di dokumen.',
                        ],
                        'skills' => [
                            'type' => 'ARRAY',
                            'items' => ['type' => 'STRING'],
                            'description' => 'Daftar skill tervalidasi yang akan dicantumkan.',
                        ],
                    ],
                    'required' => ['document_title'],
                ],
            ],
            [
                'name' => 'kirim_data_vendor',
                'description' => '[IMPACT TOOL] Mengirimkan ringkasan profil & lamaran pengguna ke vendor penyedia lowongan kerja. Memerlukan persetujuan pengguna sebelum dieksekusi.',
                'parameters' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        'vendor_id' => [
                            'type' => 'STRING',
                            'description' => 'ID vendor tujuan, misal vnd-karya.',
                        ],
                        'job_id' => [
                            'type' => 'STRING',
                            'description' => 'ID lowongan tujuan, misal job-1.',
                        ],
                        'cover_note' => [
                            'type' => 'STRING',
                            'description' => 'Catatan singkat perkenalan pelamar.',
                        ],
                    ],
                    'required' => ['vendor_id', 'job_id'],
                ],
            ],
        ];
    }

    /**
     * Instruksi sistem per peran agen dalam bahasa Indonesia dengan aturan anti-halusinasi.
     */
    public static function systemInstructionFor(string $role): string
    {
        $base = <<<'PROMPT'
Kamu adalah Koko, asisten agen AI untuk aplikasi "Naikelas" (Human-AI Collaboration).
ATURAN WAJIB:
1. Selalu gunakan bahasa Indonesia yang sopan, jelas, dan ringkas.
2. DILARANG mengarang data pribadi pengguna (nama, email, nomor HP) atau mengarang projek/lowongan fiktif. Selalu panggil tool terlebih dahulu untuk mengambil data nyata dari database.
3. Jangan pernah melakukan perubahan besar secara diam-diam: untuk menyimpan roadmap (`simpan_roadmap`), membuat file Word (`buat_file_word`), atau mengirim lamaran ke vendor (`kirim_data_vendor`), panggil tool terkait agar sistem meminta persetujuan pengguna terlebih dahulu.
4. Jelaskan alasan saranmu secara singkat berdasarkan data hasil tool.
PROMPT;

        $roleGuidance = match ($role) {
            'survey' => 'Peran aktif: SURVEI. Bantu pengguna meninjau atau menyimpan jawaban survei (`ambil_hasil_survei`, `simpan_jawaban_survei`).',
            'analysis' => 'Peran aktif: ANALISIS SKILL. Ambil hasil survei, cari lowongan relevan, lalu hitung gap skill (`ambil_hasil_survei`, `cari_lowongan`, `hitung_gap_skill`).',
            'roadmap' => 'Peran aktif: ROADMAP. Ambil hasil survei dan gap skill, lalu susun roadmap 5 level dan panggil `simpan_roadmap` agar pengguna bisa meninjau dan menyetujui.',
            'jobs' => 'Peran aktif: LOWONGAN & VENDOR. Ambil hasil survei, cari lowongan cocok (`cari_lowongan`), dan bila pengguna ingin melamar panggil `kirim_data_vendor` untuk meminta persetujuan.',
            'portfolio' => 'Peran aktif: PORTOFOLIO. Susun draf portofolio terstruktur (`susun_draf_portofolio`) berdasarkan data asli, dan bila pengguna meminta dokumen Word panggil `buat_file_word` untuk meminta persetujuan.',
            default => 'Bantu pengguna menggunakan tool yang tersedia sesuai kebutuhan.',
        };

        return $base."\n\n".$roleGuidance;
    }
}
