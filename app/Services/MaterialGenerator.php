<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Roadmap;

/**
 * Menyusun daftar materi 5 level untuk halaman /materials.
 * Mengambil isi bab asli dari modul Word (.docx) yang diterbitkan admin melalui ModuleContentResolver,
 * serta menyertakan dbId tiap level agar video pelajaran Sky (LevelVideoLessonPanel) dapat diputar & di-cache.
 */
class MaterialGenerator
{
    public function __construct(
        private ?ModuleContentResolver $moduleResolver = null,
    ) {
        $this->moduleResolver ??= app(ModuleContentResolver::class);
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function forRoadmap(Roadmap $roadmap): array
    {
        $roadmap->loadMissing('levels');
        $track = $roadmap->track_name;

        return $roadmap->levels->map(function ($level, $idx) use ($track) {
            $lvlId = "lvl-{$level->level}";
            $skills = is_array($level->target_skills) ? $level->target_skills : [];
            $skill0 = $skills[0] ?? $level->title;
            $skill1 = $skills[1] ?? $skill0;

            $resolved = $this->moduleResolver->chaptersForRoadmapLevel($level);
            $chapters = $resolved['chapters'];
            $moduleName = $resolved['module_name'];
            $hasModule = count($chapters) > 0;

            if ($hasModule) {
                $firstChapter = $chapters[0];
                $secondChapter = $chapters[1] ?? $firstChapter;

                $combinedGuide = collect($chapters)
                    ->map(fn (array $ch) => "### {$ch['title']}\n".trim($ch['content']))
                    ->implode("\n\n");

                $articleTitle = "Ringkasan Modul: {$firstChapter['title']}";
                $articleSummary = "Disusun dari modul resmi \"{$moduleName}\" ({$firstChapter['title']}).";
                $articleContent = mb_substr($combinedGuide, 0, 3500);
                $exerciseTitle = "Latihan Praktik: {$secondChapter['title']}";
                $exerciseSummary = "Terapkan konsep dari bab \"{$secondChapter['title']}\" pada modul {$moduleName}, lalu catat hasilmu untuk bahan portofolio.";
            } else {
                $articleTitle = "Panduan Ringkas: {$skill0}";
                $articleSummary = "Penjelasan terstruktur mengenai {$skill0} di bidang {$track}. (Admin belum menerbitkan modul Word untuk tingkat {$resolved['module_level']}.)";
                $articleContent = "Poin penting:\n1. Pahami konsep inti {$skill0}.\n2. Pecah praktik menjadi langkah kecil agar mudah diperiksa ulang.\n3. Simpan catatan latihanmu sebagai bahan portofolio.";
                $exerciseTitle = "Latihan Mandiri: Mini Tugas {$skill1}";
                $exerciseSummary = "Kerjakan studi kasus ringan untuk melatih {$skill1}, lalu simpan hasilnya di kotak bahan portofolio di bawah.";
            }

            return [
                'dbId' => $level->id,
                'levelId' => $lvlId,
                'levelNumber' => $level->level,
                'levelTitle' => $level->title,
                'moduleSource' => $moduleName,
                'moduleLevel' => $resolved['module_level'],
                'kokoReason' => $level->koko_reason,
                'aiGuidance' => $hasModule
                    ? "Level {$level->level} mengambil materi dari modul \"{$moduleName}\". Putar Video Pembelajaran Sky di atas agar Sky mengajarkan isi babnya langkah demi langkah."
                    : ($idx === 0
                        ? 'Mulai dari Tugas Hari Ini (1 artikel + 1 latihan, ±15 menit) agar langsung terasa kemajuannya.'
                        : "Di Level {$level->level}, fokuskan praktik pada \"{$skill0}\" dan simpan ringkasan latihanmu untuk portofolio."),
                'items' => [
                    [
                        'id' => "{$lvlId}-art",
                        'type' => 'article',
                        'title' => $articleTitle,
                        'duration' => '7 menit baca',
                        'summary' => $articleSummary,
                        'content' => $articleContent,
                    ],
                    [
                        'id' => "{$lvlId}-vid",
                        'type' => 'video',
                        'title' => "Video Pembelajaran Sky: {$level->title}",
                        'duration' => '5–10 menit',
                        'summary' => $hasModule
                            ? "Sky mengajarkan isi modul \"{$moduleName}\" secara interaktif dengan ilustrasi pixel dan suara Bahasa Indonesia."
                            : 'Gunakan pemutar Video Pembelajaran Sky di bagian atas level ini.',
                        'videoPlaceholderLabel' => "Video Pembelajaran Sky — Level {$level->level}: {$level->title}",
                    ],
                    [
                        'id' => "{$lvlId}-lab",
                        'type' => 'exercise',
                        'title' => $exerciseTitle,
                        'duration' => '8 menit praktik',
                        'summary' => $exerciseSummary,
                        'checklist' => [
                            'Baca atau dengarkan penjelasan Sky dari bab modul level ini',
                            'Praktikkan minimal 2 poin utama dari materi',
                            'Simpan ringkasan hasil atau tautan latihan sebagai bahan portofolio',
                        ],
                    ],
                    [
                        'id' => "{$lvlId}-quiz",
                        'type' => 'quiz',
                        'title' => "Kuis Singkat Level {$level->level}",
                        'duration' => '4 menit',
                        'question' => "Saat mempelajari \"{$level->title}\", langkah mana yang paling membantu agar konsep benar-benar dikuasai?",
                        'options' => [
                            'Langsung melewatkan praktik tanpa memahami contohnya',
                            'Memahami penjelasan inti dari modul, mencoba latihan kecil, lalu memeriksa ulang hasilnya',
                            'Menghafal istilah tanpa tahu kapan dipakai',
                        ],
                        'correctIndex' => 1,
                        'altExplanation' => "Kunci menguasai \"{$level->title}\" adalah menggabungkan pemahaman dari modul dengan latihan kecil yang langsung dicoba sendiri.",
                        'extraPractice' => "Latihan singkat (5 menit): tuliskan 3 poin paling penting dari \"{$level->title}\" dengan bahasamu sendiri.",
                    ],
                ],
            ];
        })->values()->all();
    }
}
