<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateVideoMaterialJob;
use App\Models\LearningModule;
use App\Models\LearningModuleChapter;
use App\Models\VideoMaterial;
use App\Services\VideoCommandParser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class ModuleVideoController extends Controller
{
    /** Batas bab dalam satu video. */
    private const MAX_CHAPTERS = 6;

    /** Jumlah karakter materi yang dikirim ke AI untuk satu video. */
    private const MAX_SOURCE_CHARS = 24000;

    public function suggestions(): JsonResponse
    {
        $done = VideoMaterial::whereNotNull('learning_module_chapter_id')
            ->get(['learning_module_chapter_id', 'chapter_ids'])
            ->flatMap(fn (VideoMaterial $video) => $video->chapter_ids ?: [$video->learning_module_chapter_id])
            ->all();

        $data = $this->publishedChapters()
            ->map(fn (array $row) => [
                'chapter_id' => $row['chapter']->id,
                'module_id' => $row['module']->id,
                'field' => $row['module']->field,
                'level' => $row['module']->level,
                'title' => $row['chapter']->title,
                'has_video' => in_array($row['chapter']->id, $done, true),
            ])
            ->values();

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'chapter_ids' => ['required', 'array', 'min:1', 'max:'.self::MAX_CHAPTERS],
            'chapter_ids.*' => ['integer', 'distinct'],
        ]);

        $rows = $this->publishedChapters()
            ->filter(fn (array $row) => in_array($row['chapter']->id, array_map('intval', $validated['chapter_ids']), true));

        return $this->createVideos($request, $rows);
    }

    public function command(Request $request, VideoCommandParser $parser): JsonResponse
    {
        $validated = $request->validate(['command' => ['required', 'string', 'max:300']]);

        $all = $this->publishedChapters();
        if ($all->isEmpty()) {
            return $this->fail('Belum ada modul yang dipublikasikan.');
        }

        $fields = $all->map(fn (array $row) => $row['module']->field)->unique()->values()->all();
        $parsed = $parser->parse($validated['command'], $fields);

        // Kalau hanya ada satu bidang, nama bidang tidak wajib disebut
        if ($parsed['field'] === null && count($fields) === 1) {
            $parsed['field'] = $fields[0];
        }

        if ($parsed['field'] === null) {
            return $this->fail('Sebutkan bidangnya. Yang tersedia: '.implode(', ', $fields).'.');
        }
        if ($parsed['chapters'] === []) {
            return $this->fail('Sebutkan babnya, contoh: "pendahuluan sampai bab 4".');
        }

        $rows = $all->filter(fn (array $row) => $row['module']->field === $parsed['field']
            && ($parsed['level'] === null || $row['module']->level === $parsed['level']));

        if ($rows->map(fn (array $row) => $row['module']->id)->unique()->count() > 1) {
            return $this->fail('Ada lebih dari satu modul yang cocok. Sebutkan tingkatnya (fundamental, medium, atau expert). Kalau modulnya dobel, tarik salah satu.');
        }

        $rows = $rows->filter(fn (array $row) => in_array($row['number'], $parsed['chapters'], true));

        if ($rows->isEmpty()) {
            return $this->fail('Bab atau tingkat itu tidak ditemukan.');
        }
        if ($rows->count() > self::MAX_CHAPTERS) {
            return $this->fail('Maksimal '.self::MAX_CHAPTERS.' bab dalam satu video.');
        }

        return $this->createVideos($request, $rows);
    }

    /**
     * Semua bab dari modul terbit. Nomor bab diambil dari judul "BAB n".
     * Bab tanpa nomor di modul yang memakai "BAB n" (misalnya Pendahuluan) bernomor 0.
     *
     * @return Collection<int, array{module: LearningModule, chapter: LearningModuleChapter, number: int}>
     */
    private function publishedChapters(): Collection
    {
        return LearningModule::with('chapters')
            ->where('status', LearningModule::STATUS_PUBLISHED)
            ->orderBy('field')
            ->get()
            ->flatMap(function (LearningModule $module) {
                $numbered = $module->chapters->contains(
                    fn (LearningModuleChapter $chapter) => preg_match('/^\s*bab\s*\d+/i', $chapter->title) === 1
                );

                return $module->chapters->map(function (LearningModuleChapter $chapter) use ($module, $numbered) {
                    if (preg_match('/^\s*bab\s*(\d+)/i', $chapter->title, $match) === 1) {
                        $number = (int) $match[1];
                    } elseif ($numbered || stripos($chapter->title, 'pendahuluan') !== false) {
                        $number = 0;
                    } else {
                        $number = $chapter->order_index;
                    }

                    return ['module' => $module, 'chapter' => $chapter, 'number' => $number];
                });
            })
            ->values();
    }

    /**
     * Gabungkan semua bab terpilih menjadi SATU video.
     */
    private function createVideos(Request $request, Collection $rows): JsonResponse
    {
        $rows = $rows->values();

        if ($rows->isEmpty()) {
            return $this->fail('Bab tidak ditemukan. Pastikan modulnya sudah dipublikasikan.');
        }
        if ($rows->map(fn (array $row) => $row['module']->id)->unique()->count() > 1) {
            return $this->fail('Bab yang digabung harus dari modul yang sama.');
        }

        $module = $rows->first()['module'];
        $chapters = $rows->map(fn (array $row) => $row['chapter']);
        $ids = $chapters->map(fn (LearningModuleChapter $chapter) => $chapter->id)->sort()->values()->all();

        $exists = VideoMaterial::where('learning_module_chapter_id', $chapters->first()->id)
            ->get()
            ->contains(fn (VideoMaterial $video) => ($video->chapter_ids ?: [$video->learning_module_chapter_id]) === $ids);

        if ($exists) {
            return $this->fail('Video dengan bab yang sama sudah ada. Cek daftar video (pakai proses ulang kalau gagal).');
        }

        // Setiap bab mendapat jatah yang sama supaya bab terakhir tidak terpotong
        $perChapter = intdiv(self::MAX_SOURCE_CHARS, $chapters->count());
        $source = $chapters
            ->map(fn (LearningModuleChapter $chapter) => "### {$chapter->title}\n".mb_substr($chapter->content, 0, $perChapter))
            ->implode("\n\n");

        $title = $chapters->count() === 1
            ? $chapters->first()->title
            : $chapters->first()->title.' s.d. '.$chapters->last()->title;

        $material = VideoMaterial::create([
            'created_by' => $request->user()->id,
            'learning_module_chapter_id' => $chapters->first()->id,
            'chapter_ids' => $ids,
            'title' => mb_substr("{$module->field}: {$title}", 0, 200),
            'source_content' => $source,
            'status' => VideoMaterial::STATUS_PROCESSING,
            'total_segments' => 0,
            'completed_segments' => 0,
        ]);

        GenerateVideoMaterialJob::dispatch($material->id);

        return response()->json([
            'success' => true,
            'message' => "Masuk antrean: 1 video dari {$chapters->count()} bab.",
        ], 201);
    }

    private function fail(string $message): JsonResponse
    {
        return response()->json(['success' => false, 'message' => $message], 422);
    }
}
