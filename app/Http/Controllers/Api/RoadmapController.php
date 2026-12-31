<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateLevelLessonJob;
use App\Models\Roadmap;
use App\Models\RoadmapLevelLesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoadmapController extends Controller
{
    public function active(Request $request): JsonResponse
    {
        $roadmap = $request->user()
            ->roadmaps()
            ->where('approved', true)
            ->latest()
            ->with('levels')
            ->first();

        if (! $roadmap) {
            return response()->json([
                'success' => false,
                'message' => 'Belum ada roadmap aktif.',
                'code' => 'NOT_FOUND',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $roadmap,
        ]);
    }

    /**
     * Setujui roadmap dan jadwalkan pembuatan materi & video di background (queue) bertahap per level.
     */
    public function approve(Request $request, Roadmap $roadmap): JsonResponse
    {
        if ($roadmap->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        $roadmap->update(['approved' => true]);
        $roadmap->load('levels');

        $queuedCount = 0;

        foreach ($roadmap->levels as $idx => $level) {
            $lesson = RoadmapLevelLesson::firstOrCreate(
                ['roadmap_level_id' => $level->id],
                [
                    'status' => RoadmapLevelLesson::STATUS_PENDING,
                    'total_segments' => 0,
                    'completed_segments' => 0,
                ]
            );

            if (in_array($lesson->status, [RoadmapLevelLesson::STATUS_READY, RoadmapLevelLesson::STATUS_PROCESSING], true)) {
                continue;
            }

            $lesson->update([
                'status' => RoadmapLevelLesson::STATUS_PROCESSING,
                'error_message' => null,
            ]);

            // Jadwalkan bertahap per level (0s, 15s, 30s, 45s, 60s) agar ramah kuota gratis Gemini
            $delaySeconds = $idx * 15;
            if ($delaySeconds > 0) {
                GenerateLevelLessonJob::dispatch($lesson->id)->delay(now()->addSeconds($delaySeconds));
            } else {
                GenerateLevelLessonJob::dispatch($lesson->id);
            }

            $queuedCount++;
        }

        return response()->json([
            'success' => true,
            'message' => $queuedCount > 0
                ? "Roadmap disetujui! {$queuedCount} level materi & video mulai disiapkan bertahap di background."
                : 'Roadmap disetujui! Materi & video sudah siap dari cache.',
            'data' => $roadmap->fresh('levels'),
            'queued_levels' => $queuedCount,
        ]);
    }
}
