<?php

namespace App\Services;

use App\Models\Roadmap;

class MaterialGenerator
{
    /**
     * @return list<array<string, mixed>>
     */
    public function forRoadmap(Roadmap $roadmap): array
    {
        $roadmap->loadMissing('levels');
        $track = $roadmap->track_name;

        return $roadmap->levels->map(function ($level, $idx) use ($track) {
            $lvlId = "lvl-{$level->level}";
            $skills = $level->target_skills;
            $skill0 = $skills[0] ?? 'Konsep Inti';
            $skill1 = $skills[1] ?? $skill0;

            return [
                'levelId' => $lvlId,
                'levelNumber' => $level->level,
                'levelTitle' => $level->title,
                'kokoReason' => $level->koko_reason,
                'aiGuidance' => $idx === 0
                    ? 'Mulai dari Tugas Hari Ini (1 artikel + 1 latihan, ±15 menit) agar langsung terasa kemajuannya. Simpan catatan latihanmu untuk bahan portofolio nanti.'
                    : "Di Level {$level->level}, fokuskan praktik pada \"{$skill0}\". Jangan lupa simpan ringkasan latihanmu agar Koko bisa membantumu merangkum portofolio.",
                'items' => [
                    [
                        'id' => "{$lvlId}-art",
                        'type' => 'article',
                        'title' => "Panduan Ringkas: {$skill0}",
                        'duration' => '7 menit baca',
                        'summary' => "Penjelasan terstruktur mengenai {$skill0} beserta contoh penerapan nyata di lingkungan kerja {$track}.",
                        'content' => "Poin penting:\n1. Pahami standar kualitas yang diharapkan tim kerja untuk skill {$skill0}.\n2. Pecah pekerjaan menjadi langkah kecil agar mudah diperiksa ulang.\n3. Simpan catatan atau contoh kerjamu di akhir level sebagai bahan portofolio.",
                    ],
                    [
                        'id' => "{$lvlId}-vid",
                        'type' => 'video',
                        'title' => "Video Praktik: Langkah demi Langkah {$level->title}",
                        'duration' => '10 menit',
                        'summary' => 'Simulasi alur kerja nyata dengan studi kasus yang sering dihadapi talenta pemula.',
                        'videoPlaceholderLabel' => "Preview Video Pembelajaran — Level {$level->level}: {$level->title}",
                    ],
                    [
                        'id' => "{$lvlId}-lab",
                        'type' => 'exercise',
                        'title' => "Latihan Mandiri: Mini Tugas {$skill1}",
                        'duration' => '8 menit praktik',
                        'summary' => "Kerjakan studi kasus ringan untuk melatih {$skill1}, lalu simpan hasilnya di kotak bahan portofolio di bawah.",
                        'checklist' => [
                            'Siapkan file atau catatan kerja baru dengan penamaan rapi',
                            'Terapkan minimal 2 prinsip utama dari artikel dan video',
                            'Simpan ringkasan hasil atau tautan latihan sebagai bahan portofolio',
                        ],
                    ],
                    [
                        'id' => "{$lvlId}-quiz",
                        'type' => 'quiz',
                        'title' => "Kuis Singkat Level {$level->level}",
                        'duration' => '4 menit',
                        'question' => "Manakah langkah terbaik saat menerapkan {$skill0} pada tugas kantor nyata?",
                        'options' => [
                            'Langsung bekerja tanpa membaca instruksi agar terlihat cepat',
                            'Memahami tujuan tugas, menyusun langkah rapi, lalu mengecek ulang hasilnya sebelum diserahkan',
                            'Menunggu rekan kerja menyelesaikan semuanya tanpa bertanya',
                        ],
                        'correctIndex' => 1,
                        'altExplanation' => "Bayangkan {$skill0} seperti menyiapkan berkas rapat penting: jika kita cek instruksi dulu dan periksa ulang hasilnya, kesalahan bisa dicegah sejak awal dan tim lebih percaya pada kerjamu.",
                        'extraPractice' => "Latihan tambahan singkat (5 menit): tuliskan 3 poin pemeriksaan ulang (checklist pribadi) yang akan kamu cek sebelum mengumpulkan tugas {$skill0}.",
                    ],
                ],
            ];
        })->values()->all();
    }
}
