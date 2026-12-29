<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobListing;
use App\Models\RoadmapLevel;
use App\Services\StreakService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserProfileController extends Controller
{
    public function __construct(
        private StreakService $streakService,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $user->bio,
                'avatar_url' => $user->avatar_url,
                'phone' => $user->phone,
                'education_level' => $user->education_level,
                'graduation_year' => $user->graduation_year,
                'created_at' => $user->created_at,
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'education_level' => ['nullable', 'string', 'in:SMA,SMK,D3,S1'],
            'graduation_year' => ['nullable', 'integer', 'min:2000', 'max:2030'],
        ]);

        $request->user()->update($validated);

        $user = $request->user()->fresh();

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'bio' => $user->bio,
                'avatar_url' => $user->avatar_url,
                'phone' => $user->phone,
                'education_level' => $user->education_level,
                'graduation_year' => $user->graduation_year,
                'created_at' => $user->created_at,
            ],
            'message' => 'Profil berhasil diperbarui.',
        ]);
    }

    public function progress(Request $request): JsonResponse
    {
        $user = $request->user();

        $hasSurvey = $user->surveys()->exists();

        if (! $hasSurvey) {
            return response()->json([
                'success' => true,
                'data' => [
                    'has_survey' => false,
                    'has_roadmap' => false,
                    'roadmap' => null,
                    'stats' => null,
                ],
            ]);
        }

        $roadmap = $user->roadmaps()
            ->where('approved', true)
            ->latest()
            ->with('levels')
            ->first();

        if (! $roadmap) {
            return response()->json([
                'success' => true,
                'data' => [
                    'has_survey' => true,
                    'has_roadmap' => false,
                    'roadmap' => null,
                    'stats' => null,
                ],
            ]);
        }

        $levels = $roadmap->levels;
        $completedLevels = $levels->where('is_completed', true);
        $completedCount = $completedLevels->count();
        $totalLevels = $levels->count();

        $currentLevel = $totalLevels;
        foreach ($levels as $level) {
            if (! $level->is_completed) {
                $currentLevel = $level->level;
                break;
            }
        }

        $progressPercentage = $totalLevels > 0
            ? (int) round(($completedCount / $totalLevels) * 100)
            : 0;

        $scores = $completedLevels->pluck('score')->filter()->values();
        $avgScore = $scores->isNotEmpty() ? round($scores->avg(), 1) : 0;

        $daysSinceStart = (int) now()->diffInDays($roadmap->created_at);

        $jobsMatched = JobListing::where('track', $roadmap->track_name)
            ->where('is_active', true)
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'has_survey' => true,
                'has_roadmap' => true,
                'roadmap' => [
                    'id' => $roadmap->id,
                    'track' => $roadmap->track_name,
                    'target_role' => $roadmap->career_goal,
                    'total_levels' => $totalLevels,
                    'completed_levels' => $completedCount,
                    'current_level' => $currentLevel,
                    'progress_percentage' => $progressPercentage,
                    'levels' => $levels->map(fn ($l) => [
                        'id' => $l->id,
                        'level' => $l->level,
                        'title' => $l->title,
                        'is_completed' => $l->is_completed,
                        'completed_at' => $l->completed_at?->toDateString(),
                        'score' => $l->score,
                    ])->values(),
                ],
                'stats' => [
                    'days_since_start' => $daysSinceStart,
                    'avg_score' => $avgScore,
                    'jobs_matched' => $jobsMatched,
                ],
            ],
        ]);
    }

    public function completeLevel(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'roadmap_level_id' => ['required', 'integer', 'exists:roadmap_levels,id'],
            'score' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        $level = RoadmapLevel::findOrFail($validated['roadmap_level_id']);
        $roadmap = $level->roadmap;

        if ($roadmap->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        return DB::transaction(function () use ($level, $roadmap, $validated, $request) {
            $level = RoadmapLevel::lockForUpdate()->findOrFail($level->id);

            if ($level->is_completed) {
                return response()->json([
                    'success' => false,
                    'message' => 'Level ini sudah diselesaikan.',
                    'code' => 'ALREADY_COMPLETED',
                ], 409);
            }

            if ($level->level > 1) {
                $previousCompleted = $roadmap->levels()
                    ->where('level', $level->level - 1)
                    ->where('is_completed', true)
                    ->exists();

                if (! $previousCompleted) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Selesaikan level sebelumnya terlebih dahulu.',
                        'code' => 'LEVEL_SKIPPED',
                    ], 422);
                }
            }

            $level->update([
                'is_completed' => true,
                'completed_at' => now(),
                'score' => $validated['score'],
                'status' => 'completed',
            ]);

            $this->streakService->recordActivity($request->user());

            $nextLevel = $roadmap->levels()
                ->where('level', $level->level + 1)
                ->first();

            if ($nextLevel) {
                $nextLevel->update(['status' => 'active']);
            }

            $totalLevels = $roadmap->levels()->count();
            $completedCount = $roadmap->levels()->where('is_completed', true)->count();
            $progressPercentage = $totalLevels > 0
                ? (int) round(($completedCount / $totalLevels) * 100)
                : 0;

            return response()->json([
                'success' => true,
                'message' => 'Level berhasil diselesaikan!',
                'data' => [
                    'level' => $level->fresh(),
                    'next_level' => $nextLevel?->fresh(),
                    'progress_percentage' => $progressPercentage,
                ],
            ]);
        });
    }

    public function streak(Request $request): JsonResponse
    {
        $data = $this->streakService->getStreak($request->user());
        $data['message'] = StreakService::motivationMessage($data['current_streak']);

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }
}
