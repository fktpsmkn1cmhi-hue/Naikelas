<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateLevelLessonJob;
use App\Models\Roadmap;
use App\Models\RoadmapLevel;
use App\Models\RoadmapLevelLesson;
use App\Services\MaterialGenerator;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MaterialController extends Controller
{
    public function index(Request $request, Roadmap $roadmap, MaterialGenerator $generator): JsonResponse
    {
        if ($roadmap->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $generator->forRoadmap($roadmap),
        ]);
    }

    /**
     * Ambil video materi pembelajaran yang sudah di-cache untuk 1 level roadmap.
     */
    public function showLesson(Request $request, RoadmapLevel $level): JsonResponse
    {
        $level->loadMissing('roadmap');
        if (! $level->roadmap || $level->roadmap->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        $lesson = RoadmapLevelLesson::with('segments')
            ->where('roadmap_level_id', $level->id)
            ->first();

        return response()->json([
            'success' => true,
            'data' => $lesson ? $this->formatLesson($level, $lesson) : [
                'id' => null,
                'roadmap_level_id' => $level->id,
                'title' => "Level {$level->level}: {$level->title}",
                'status' => 'not_generated',
                'total_segments' => 0,
                'completed_segments' => 0,
                'error_message' => null,
                'segments' => [],
            ],
        ]);
    }

    /**
     * Mulai generate video pembelajaran level lewat queue (atau langsung kembalikan cache bila sudah ready).
     */
    public function generateLesson(Request $request, RoadmapLevel $level): JsonResponse
    {
        $level->loadMissing('roadmap');
        if (! $level->roadmap || $level->roadmap->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        $lesson = RoadmapLevelLesson::with('segments')->firstOrCreate(
            ['roadmap_level_id' => $level->id],
            [
                'status' => RoadmapLevelLesson::STATUS_PENDING,
                'total_segments' => 0,
                'completed_segments' => 0,
            ]
        );

        $force = (bool) $request->boolean('force', false);

        // Jika sudah siap (ter-cache) dan tidak diminta force regenerate, langsung kembalikan tanpa panggil AI
        if (! $force && $lesson->status === RoadmapLevelLesson::STATUS_READY && $lesson->segments->isNotEmpty()) {
            return response()->json([
                'success' => true,
                'cached' => true,
                'message' => 'Video pembelajaran dimuat dari cache.',
                'data' => $this->formatLesson($level, $lesson),
            ]);
        }

        if ($force && $lesson->status !== RoadmapLevelLesson::STATUS_PROCESSING) {
            $lesson->segments()->delete();
            $lesson->update([
                'segments_json' => null,
                'total_segments' => 0,
                'completed_segments' => 0,
                'status' => RoadmapLevelLesson::STATUS_PENDING,
                'error_message' => null,
            ]);
        }

        if ($lesson->status !== RoadmapLevelLesson::STATUS_PROCESSING) {
            $lesson->update([
                'status' => RoadmapLevelLesson::STATUS_PROCESSING,
                'error_message' => null,
            ]);

            GenerateLevelLessonJob::dispatch($lesson->id);
        }

        return response()->json([
            'success' => true,
            'cached' => false,
            'message' => 'Sky sedang menyiapkan naskah, ilustrasi, dan suara pembelajaran di antrean.',
            'data' => $this->formatLesson($level, $lesson->fresh('segments')),
        ], 202);
    }

    public function downloadPdf(Request $request, RoadmapLevel $level, MaterialGenerator $generator): Response
    {
        $level->loadMissing('roadmap');
        if (! $level->roadmap || $level->roadmap->user_id !== $request->user()->id) {
            abort(403, 'Akses ditolak.');
        }

        $roadmap = $level->roadmap;
        $allMaterials = $generator->forRoadmap($roadmap);
        $levelMaterials = collect($allMaterials)
            ->where('levelNumber', $level->level)
            ->flatMap(fn ($group) => $group['items'] ?? [])
            ->values()
            ->toArray();

        $pdf = Pdf::loadView('pdf.material', [
            'level' => $level,
            'roadmap' => $roadmap,
            'materials' => $levelMaterials,
        ]);

        $filename = "materi-level-{$level->level}.pdf";

        return $pdf->download($filename);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatLesson(RoadmapLevel $level, RoadmapLevelLesson $lesson): array
    {
        return [
            'id' => $lesson->id,
            'roadmap_level_id' => $level->id,
            'title' => "Level {$level->level}: {$level->title}",
            'status' => $lesson->status,
            'total_segments' => $lesson->total_segments,
            'completed_segments' => $lesson->completed_segments,
            'error_message' => $lesson->error_message,
            'segments' => $lesson->segments,
        ];
    }
}
