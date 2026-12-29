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
 * Hermes (JSON segmen) -> FLUX (ilustrasi pixel art) -> Gemini TTS (audio WAV).
 */
class GenerateLevelLessonJob implements ShouldQueue
{
    use InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 5;

    public int $timeout = 600;

    /** @var array<int, int> */
    public array $backoff = [15, 30, 60, 120];

    public function __construct(
        public readonly int $lessonId,
    ) {}

    public function handle(
        LevelLessonGeneratorService $hermes,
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
            // 1. Buat segmen JSON dari Hermes jika belum ada di cache DB
            if ($lesson->segments->isEmpty()) {
                $generated = $hermes->generateSegments($lesson->roadmapLevel);

                $lesson->update([
                    'segments_json' => $generated,
                    'total_segments' => count($generated['segmen']),
                ]);

                foreach ($generated['segmen'] as $idx => $seg) {
                    RoadmapLevelSegment::create([
                        'roadmap_level_lesson_id' => $lesson->id,
                        'order_index' => $idx + 1,
                        'title' => $seg['judul'],
                        'screen_text' => $seg['teks_layar'],
                        'narration_text' => $seg['naskah_narasi'],
                        'expression' => $seg['ekspresi'],
                        'image_prompt' => $seg['deskripsi_ilustrasi'],
                        'status' => 'pending',
                    ]);
                }

                $lesson->load('segments');
            }

            // 2. Buat ilustrasi FLUX & audio Gemini TTS WAV (lewati yang sudah di-cache)
            $disk = Storage::disk('public');
            $completed = 0;

            foreach ($lesson->segments as $seg) {
                $hasImg = $seg->image_path && $disk->exists($seg->image_path);
                $hasAud = $seg->audio_path && $disk->exists($seg->audio_path);

                if ($hasImg && $hasAud && $seg->status === 'done') {
                    $completed++;

                    continue;
                }

                try {
                    if (! $hasImg) {
                        $seg->image_path = $flux->generateImage(
                            $seg->image_prompt,
                            100000 + $lesson->id,
                            $seg->order_index
                        );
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
