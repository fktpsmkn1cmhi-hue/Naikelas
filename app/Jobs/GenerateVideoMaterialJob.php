<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\VideoMaterial;
use App\Models\VideoMaterialSegment;
use App\Services\VideoMaterial\CloudflareFluxService;
use App\Services\VideoMaterial\GeminiTtsService;
use App\Services\VideoMaterial\HermesScriptService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Job pembuatan video materi otomatis (Hermes -> FLUX -> Gemini TTS).
 * Mendukung resume: bagian yang gambar/audionya sudah tersimpan tidak akan dibuat ulang.
 */
class GenerateVideoMaterialJob implements ShouldQueue
{
    use InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 5;

    public int $timeout = 600;

    /**
     * @var array<int, int>
     */
    public array $backoff = [15, 30, 60, 120];

    public function __construct(
        public readonly int $videoMaterialId,
    ) {}

    public function handle(
        HermesScriptService $hermes,
        CloudflareFluxService $flux,
        GeminiTtsService $tts,
    ): void {
        $material = VideoMaterial::with('segments')->find($this->videoMaterialId);
        if (! $material) {
            return;
        }

        $material->update([
            'status' => VideoMaterial::STATUS_PROCESSING,
            'error_message' => null,
        ]);

        try {
            // Tahap 1: Buat naskah JSON dari Hermes HANYA jika segmen belum pernah dibuat
            if ($material->segments->isEmpty()) {
                $script = $hermes->generateScript($material->title, $material->source_content);

                $material->update([
                    'script_json' => $script,
                    'total_segments' => count($script['bagian']),
                ]);

                foreach ($script['bagian'] as $index => $item) {
                    VideoMaterialSegment::create([
                        'video_material_id' => $material->id,
                        'order_index' => $index + 1,
                        'narration_text' => $item['teks'],
                        'expression' => $item['ekspresi'],
                        'image_prompt' => $item['prompt_gambar'],
                        'status' => 'pending',
                    ]);
                }

                $material->load('segments');
            }

            // Tahap 2: Untuk tiap bagian, buat gambar FLUX & audio Gemini TTS (lewati jika sudah jadi)
            $completed = 0;
            $disk = Storage::disk('public');

            foreach ($material->segments as $segment) {
                $hasImage = $segment->image_path && $disk->exists($segment->image_path);
                $hasAudio = $segment->audio_path && $disk->exists($segment->audio_path);

                if ($hasImage && $hasAudio && $segment->status === 'done') {
                    $completed++;

                    continue;
                }

                try {
                    if (! $hasImage) {
                        $imagePath = $flux->generateImage(
                            $segment->image_prompt,
                            $material->id,
                            $segment->order_index
                        );
                        $segment->image_path = $imagePath;
                        $segment->save();
                    }

                    if (! $hasAudio) {
                        $audioPath = $tts->generateAudio(
                            $segment->narration_text,
                            $material->id,
                            $segment->order_index
                        );
                        $segment->audio_path = $audioPath;
                        $segment->save();
                    }

                    $segment->update([
                        'status' => 'done',
                        'error_message' => null,
                    ]);

                    $completed++;
                    $material->update(['completed_segments' => $completed]);

                    // Jeda ringan antar bagian untuk mencegah limit 429 beruntun
                    usleep(400_000);
                } catch (Throwable $e) {
                    $segment->update([
                        'status' => 'failed',
                        'error_message' => $e->getMessage(),
                    ]);

                    // Jika kena 429 dan masih punya sisa percobaan, tunda job agar otomatis lanjut dari bagian ini
                    if ((int) $e->getCode() === 429 && $this->attempts() < $this->tries) {
                        $material->update([
                            'error_message' => 'Menunggu jeda batas permintaan API (HTTP 429), akan lanjut otomatis...',
                        ]);
                        $this->release(30 * $this->attempts());

                        return;
                    }

                    throw $e;
                }
            }

            // Semua bagian selesai -> status menjadi 'draf' agar admin bisa pratinjau dulu sebelum terbit
            $material->update([
                'status' => VideoMaterial::STATUS_DRAFT,
                'completed_segments' => $material->segments->count(),
                'total_segments' => $material->segments->count(),
                'error_message' => null,
            ]);
        } catch (Throwable $e) {
            if ((int) $e->getCode() === 429 && $this->attempts() < $this->tries) {
                $material->update([
                    'error_message' => 'Terkena limit API (429), job akan dicoba lagi otomatis...',
                ]);
                $this->release(30 * $this->attempts());

                return;
            }

            $material->update([
                'status' => VideoMaterial::STATUS_FAILED,
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    public function failed(?Throwable $exception): void
    {
        $material = VideoMaterial::find($this->videoMaterialId);
        if (! $material) {
            return;
        }

        $material->update([
            'status' => VideoMaterial::STATUS_FAILED,
            'error_message' => $exception?->getMessage() ?: 'Proses pembuatan video materi gagal.',
        ]);
    }
}
