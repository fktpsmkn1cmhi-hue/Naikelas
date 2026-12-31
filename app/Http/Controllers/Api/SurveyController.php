<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreSurveyRequest;
use App\Models\ActivityLog;
use App\Models\Survey;
use App\Services\HermesSurveyService;
use App\Services\StreakService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class SurveyController extends Controller
{
    public function __construct(
        private StreakService $streakService,
        private HermesSurveyService $hermesSurvey,
    ) {}

    /**
     * Minta pertanyaan survei berikutnya (1..6) langsung dari Hermes berdasarkan jawaban asli user.
     */
    public function nextQuestion(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'step' => ['required', 'integer', 'min:1', 'max:6'],
            'history' => ['nullable', 'array'],
            'history.*.step' => ['required_with:history', 'integer'],
            'history.*.question' => ['required_with:history', 'string'],
            'history.*.answer' => ['required_with:history'],
        ]);

        try {
            $question = $this->hermesSurvey->nextQuestion(
                $validated['history'] ?? [],
                (int) $validated['step']
            );

            return response()->json([
                'success' => true,
                'data' => $question,
            ]);
        } catch (RuntimeException $e) {
            $status = in_array($e->getCode(), [422, 429, 502, 503], true) ? $e->getCode() : 502;

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'code' => 'HERMES_ERROR',
            ], $status);
        }
    }

    /**
     * Simpan 6 jawaban survei asli user ke database, lalu analisis & buat roadmap 5 level via Hermes.
     */
    public function store(StoreSurveyRequest $request): JsonResponse
    {
        $validated = $request->validate([
            'answers' => ['required', 'array', 'min:1'],
            'placement' => ['nullable', 'array'],
            'placement.selected_field' => ['nullable', 'string', 'max:120'],
            'placement.requires_programming' => ['nullable', 'boolean'],
            'placement.assigned_level' => ['nullable', 'string', 'in:pemula,intermediate,expert'],
            'placement.include_programming_basic' => ['nullable', 'boolean'],
            'placement.note' => ['nullable', 'string', 'max:500'],
        ]);

        $survey = Survey::create([
            'user_id' => $request->user()->id,
            'answers' => $validated['answers'],
            'completed_at' => now(),
        ]);

        try {
            $result = $this->hermesSurvey->analyzeAndCreateRoadmap(
                $request->user(),
                $survey,
                $validated['answers'],
                $validated['placement'] ?? []
            );
        } catch (RuntimeException $e) {
            $status = in_array($e->getCode(), [422, 429, 502, 503], true) ? $e->getCode() : 502;

            return response()->json([
                'success' => false,
                'message' => 'Jawaban tersimpan, namun analisis AI Hermes gagal: '.$e->getMessage(),
                'code' => 'HERMES_ANALYSIS_ERROR',
            ], $status);
        }

        ActivityLog::create([
            'user_id' => $request->user()->id,
            'action' => 'survey_completed',
            'subject_type' => Survey::class,
            'subject_id' => $survey->id,
            'created_at' => now(),
        ]);

        $this->streakService->recordActivity($request->user());

        return response()->json([
            'success' => true,
            'data' => [
                'survey' => $survey->fresh(),
                'analysis' => $result['analysis'],
                'roadmap' => $result['roadmap'],
            ],
            'message' => 'Survei berhasil dianalisis dan roadmap 5 level telah disusun oleh Sky.',
        ], 201);
    }

    public function latest(Request $request): JsonResponse
    {
        $survey = $request->user()->surveys()->latest()->first();

        if (! $survey) {
            return response()->json([
                'success' => false,
                'message' => 'Belum ada survey.',
                'code' => 'NOT_FOUND',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $survey,
        ]);
    }
}
