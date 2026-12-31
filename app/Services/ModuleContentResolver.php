<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\LearningModule;
use App\Models\LearningModuleChapter;
use App\Models\RoadmapLevel;
use Illuminate\Support\Collection;

/**
 * Memetakan modul Word (.docx) yang sudah diterbitkan admin ke 5 level roadmap:
 * - Level 1–2 : Fundamental (jika butuh Dasar Pemrograman, Level 1 mengambil modul is_programming_basic = true)
 * - Level 3–4 : Medium (Intermediate)
 * - Level 5   : Expert
 *
 * Seluruh pemetaan ini dikerjakan 100% oleh KODE (tanpa AI).
 */
class ModuleContentResolver
{
    public function moduleLevelForRoadmapLevel(int $roadmapLevelNumber): string
    {
        return match (true) {
            $roadmapLevelNumber <= 2 => 'fundamental',
            $roadmapLevelNumber <= 4 => 'medium',
            default => 'expert',
        };
    }

    /**
     * Susun ringkasan daftar bab modul terbit admin per slot level 1..5
     * untuk menjadi sumber tunggal pembuatan roadmap oleh Gemini.
     *
     * @return array<int, array{level: int, module_level: string, module_name: string|null, chapters: array<int, array{title: string, excerpt: string}>}>
     */
    public function buildRoadmapOutlineForField(string $field, bool $includeProgrammingBasic = false): array
    {
        $cleanField = trim($field);

        $fieldModules = $cleanField !== ''
            ? LearningModule::with('chapters')
                ->where('status', LearningModule::STATUS_PUBLISHED)
                ->where('is_programming_basic', false)
                ->whereRaw('LOWER(field) = ?', [mb_strtolower($cleanField)])
                ->get()
                ->keyBy('level')
            : collect();

        $basicModule = $includeProgrammingBasic
            ? LearningModule::with('chapters')
                ->where('status', LearningModule::STATUS_PUBLISHED)
                ->where('is_programming_basic', true)
                ->latest('published_at')
                ->first()
            : null;

        $outline = [];

        for ($lvl = 1; $lvl <= 5; $lvl++) {
            $modLevel = $this->moduleLevelForRoadmapLevel($lvl);

            if ($lvl === 1 && $includeProgrammingBasic && $basicModule) {
                $chapters = $basicModule->chapters;
                $moduleName = $basicModule->field.' (Dasar Pemrograman)';
            } else {
                /** @var LearningModule|null $mod */
                $mod = $fieldModules->get($modLevel);
                if (! $mod) {
                    $outline[] = [
                        'level' => $lvl,
                        'module_level' => $modLevel,
                        'module_name' => null,
                        'chapters' => [],
                    ];

                    continue;
                }

                $moduleName = "{$mod->field} ({$modLevel})";
                $chapters = $this->sliceChaptersForLevel($mod->chapters, $lvl, $includeProgrammingBasic);
            }

            $outline[] = [
                'level' => $lvl,
                'module_level' => $modLevel,
                'module_name' => $moduleName,
                'chapters' => $chapters->map(fn (LearningModuleChapter $ch) => [
                    'title' => $ch->title,
                    'excerpt' => mb_substr(trim($ch->content), 0, 260),
                ])->values()->all(),
            ];
        }

        return $outline;
    }

    /**
     * Ambil bab-bab modul Word terbit admin yang sesuai dengan 1 RoadmapLevel tertentu.
     *
     * @return array{module_name: string|null, module_level: string, chapters: array<int, array{id: int, order_index: int, title: string, content: string}>}
     */
    public function chaptersForRoadmapLevel(RoadmapLevel $level): array
    {
        $level->loadMissing('roadmap');
        $roadmap = $level->roadmap;
        $trackName = trim((string) ($roadmap?->track_name ?? ''));
        $modLevel = $this->moduleLevelForRoadmapLevel((int) $level->level);

        // Deteksi apakah Level 1 adalah modul Dasar Pemrograman
        $isBasicSlot = ((int) $level->level === 1) && (
            str_contains(mb_strtolower($level->title), 'dasar pemrograman')
            || str_contains(mb_strtolower((string) $level->koko_reason), 'dasar pemrograman')
        );

        $module = null;
        if ($isBasicSlot) {
            $module = LearningModule::with('chapters')
                ->where('status', LearningModule::STATUS_PUBLISHED)
                ->where('is_programming_basic', true)
                ->latest('published_at')
                ->first();
        }

        if (! $module && $trackName !== '') {
            $module = LearningModule::with('chapters')
                ->where('status', LearningModule::STATUS_PUBLISHED)
                ->where('is_programming_basic', false)
                ->whereRaw('LOWER(field) = ?', [mb_strtolower($trackName)])
                ->where('level', $modLevel)
                ->latest('published_at')
                ->first();

            // Fallback lembut jika bidang punya modul di tingkat lain (mis. baru upload fundamental)
            if (! $module) {
                $module = LearningModule::with('chapters')
                    ->where('status', LearningModule::STATUS_PUBLISHED)
                    ->where('is_programming_basic', false)
                    ->whereRaw('LOWER(field) = ?', [mb_strtolower($trackName)])
                    ->latest('published_at')
                    ->first();
            }
        }

        if (! $module) {
            return [
                'module_name' => null,
                'module_level' => $modLevel,
                'chapters' => [],
            ];
        }

        $sliced = $isBasicSlot
            ? $module->chapters
            : $this->sliceChaptersForLevel($module->chapters, (int) $level->level, false);

        return [
            'module_name' => "{$module->field} — ".ucfirst($module->level),
            'module_level' => $module->level,
            'chapters' => $sliced->map(fn (LearningModuleChapter $ch) => [
                'id' => $ch->id,
                'order_index' => $ch->order_index,
                'title' => $ch->title,
                'content' => $ch->content,
            ])->values()->all(),
        ];
    }

    /**
     * Bagi bab modul secara merata untuk pasangan level (1 & 2 pada Fundamental, 3 & 4 pada Medium).
     *
     * @param  Collection<int, LearningModuleChapter>  $chapters
     * @return Collection<int, LearningModuleChapter>
     */
    private function sliceChaptersForLevel(Collection $chapters, int $roadmapLevel, bool $level1IsBasic): Collection
    {
        $total = $chapters->count();
        if ($total <= 1 || $roadmapLevel === 5 || ($roadmapLevel === 2 && $level1IsBasic)) {
            return $chapters;
        }

        $half = (int) ceil($total / 2);

        if ($roadmapLevel === 1 || $roadmapLevel === 3) {
            return $chapters->slice(0, $half)->values();
        }

        if ($roadmapLevel === 2 || $roadmapLevel === 4) {
            $second = $chapters->slice($half)->values();

            return $second->isNotEmpty() ? $second : $chapters;
        }

        return $chapters;
    }
}
