<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\RoadmapLevel;
use App\Models\RoadmapLevelLesson;
use App\Models\RoadmapLevelSegment;
use App\Services\VideoMaterial\CloudflareFluxService;
use App\Services\VideoMaterial\GeminiTtsService;
use App\Services\VideoMaterial\LevelLessonGeneratorService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Job queue untuk men-generate & meng-cache materi video 1 level roadmap:
 * - Gemini (JSON segmen detail >= 3 menit dari isi bab & subbab modul Word admin)
 * - FLUX (HEMAT KUOTA: 1 gambar utama per bab + maks 1 gambar ekstra analogi; segmen kode TIDAK memanggil FLUX;
 *   segmen lanjutan bab memakai ulang gambar utama bab)
 * - Gemini TTS (audio WAV Bahasa Indonesia per segmen)
 *
 * Resumable: file gambar/audio yang sudah ada di disk tidak akan dibuat ulang.
 */
class GenerateLevelLessonJob implements ShouldQueue
{
    use InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 5;

    public int $timeout = 900;

    /** @var array<int, int> */
    public array $backoff = [15, 30, 60, 120];

    public function __construct(
        public readonly int $lessonId,
    ) {}

    public function handle(
        LevelLessonGeneratorService $lessonGenerator,
        CloudflareFluxService $flux,
        GeminiTtsService $tts,
    ): void {
        $lesson = RoadmapLevelLesson::with(['roadmapLevel.roadmap', 'segments'])->find($this->lessonId);
        if (! $lesson || ! $lesson->roadmapLevel instanceof RoadmapLevel) {
            return;
        }

        $lesson->update([
            'status' => RoadmapLevelLesson::STATUS_PROCESSING,
            'error_message' => null,
        ]);

        try {
            // 1. Buat segmen JSON detail dari Gemini jika belum ada di cache DB
            if ($lesson->segments->isEmpty()) {
                $generated = $lessonGenerator->generateSegments($lesson->roadmapLevel);

                $lesson->update([
                    'segments_json' => $generated,
                    'total_segments' => count($generated['segmen']),
                ]);

                foreach ($generated['segmen'] as $idx => $seg) {
                    RoadmapLevelSegment::create([
                        'roadmap_level_lesson_id' => $lesson->id,
                        'order_index' => $idx + 1,
                        'chapter_index' => (int) ($seg['bab_ke'] ?? 1),
                        'title' => $seg['judul'],
                        'screen_text' => $seg['teks_layar'],
                        'narration_text' => $seg['naskah_narasi'],
                        'expression' => $seg['ekspresi'],
                        'visual_type' => $seg['tipe_visual'] ?? RoadmapLevelSegment::VISUAL_CHAPTER_IMAGE,
                        'image_prompt' => $seg['deskripsi_ilustrasi'] ?? '',
                        'code_snippet' => $seg['contoh_kode'] ?? null,
                        'code_language' => $seg['bahasa_kode'] ?? null,
                        'status' => 'pending',
                    ]);
                }

                $lesson->load('segments');
            }

            // 2. Proses visual FLUX (hemat kuota per bab) & audio Gemini TTS WAV
            $disk = Storage::disk('public');
            $completed = 0;

            /** @var array<int, string> $chapterMainImages Cache path gambar utama tiap bab */
            $chapterMainImages = [];
            foreach ($lesson->segments as $existingSeg) {
                if (
                    $existingSeg->visual_type === RoadmapLevelSegment::VISUAL_CHAPTER_IMAGE
                    && $existingSeg->image_path
                    && $disk->exists($existingSeg->image_path)
                ) {
                    $chapterMainImages[$existingSeg->chapter_index] = $existingSeg->image_path;
                }
            }

            foreach ($lesson->segments as $seg) {
                $visualType = $seg->visual_type ?: RoadmapLevelSegment::VISUAL_CHAPTER_IMAGE;
                $needsFluxCall = in_array(
                    $visualType,
                    [RoadmapLevelSegment::VISUAL_CHAPTER_IMAGE, RoadmapLevelSegment::VISUAL_EXTRA_IMAGE],
                    true
                );

                $hasImg = $seg->image_path && $disk->exists($seg->image_path);
                $hasAud = $seg->audio_path && $disk->exists($seg->audio_path);

                // Jika reuse_chapter_image, cukup pakai ulang gambar utama bab yang sama (tanpa panggil FLUX)
                if ($visualType === RoadmapLevelSegment::VISUAL_REUSE_CHAPTER_IMAGE) {
                    $sharedPath = $chapterMainImages[$seg->chapter_index] ?? null;
                    if ($sharedPath && $seg->image_path !== $sharedPath) {
                        $seg->image_path = $sharedPath;
                        $seg->save();
                        $hasImg = true;
                    }
                }

                $visualReady = match ($visualType) {
                    RoadmapLevelSegment::VISUAL_CODE => true,
                    RoadmapLevelSegment::VISUAL_REUSE_CHAPTER_IMAGE => true,
                    default => $hasImg,
                };

                if ($visualReady && $hasAud && $seg->status === 'done') {
                    $completed++;

                    continue;
                }

                try {
                    if ($needsFluxCall && ! $hasImg && trim((string) $seg->image_prompt) !== '') {
                        $imagePath = $flux->generateImage(
                            (string) $seg->image_prompt,
                            100000 + $lesson->id,
                            $seg->order_index
                        );
                        $seg->image_path = $imagePath;
                        $seg->save();

                        if ($visualType === RoadmapLevelSegment::VISUAL_CHAPTER_IMAGE) {
                            $chapterMainImages[$seg->chapter_index] = $imagePath;
                        }
                    } elseif ($visualType === RoadmapLevelSegment::VISUAL_REUSE_CHAPTER_IMAGE) {
                        $sharedPath = $chapterMainImages[$seg->chapter_index] ?? null;
                        if ($sharedPath) {
                            $seg->image_path = $sharedPath;
                            $seg->save();
                        }
                    } elseif ($visualType === RoadmapLevelSegment::VISUAL_CODE && $seg->image_path !== null) {
                        $seg->image_path = null;
                        $seg->save();
                    }

                    if (! $hasAud) {
                        $seg->audio_path = $tts->generateAudio(
                            $seg->narration_text,
                            100000 + $lesson->id,
                            $seg->order_index
                        );
                        $seg->save();
                    }

                    $seg->update([
                        'status' => 'done',
                        'error_message' => null,
                    ]);

                    $completed++;
                    $lesson->update(['completed_segments' => $completed]);
                    usleep(400_000);
                } catch (Throwable $e) {
                    $seg->update([
                        'status' => 'failed',
                        'error_message' => $e->getMessage(),
                    ]);

                    if ((int) $e->getCode() === 429 && $this->attempts() < $this->tries) {
                        $lesson->update(['error_message' => 'Menunggu jeda batas permintaan API (429)...']);
                        $this->release(30 * $this->attempts());

                        return;
                    }

                    throw $e;
                }
            }

            $lesson->update([
                'status' => RoadmapLevelLesson::STATUS_READY,
                'completed_segments' => $lesson->segments->count(),
                'total_segments' => $lesson->segments->count(),
                'error_message' => null,
            ]);
        } catch (Throwable $e) {
            if ((int) $e->getCode() === 429 && $this->attempts() < $this->tries) {
                $lesson->update(['error_message' => 'Batas permintaan API tercapai (429), mencoba ulang otomatis...']);
                $this->release(30 * $this->attempts());

                return;
            }

            $lesson->update([
                'status' => RoadmapLevelLesson::STATUS_FAILED,
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }
    }
}
