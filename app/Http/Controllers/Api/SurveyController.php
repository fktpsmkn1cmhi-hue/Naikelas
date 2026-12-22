<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreSurveyRequest;
use App\Models\ActivityLog;
use App\Models\Survey;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SurveyController extends Controller
{
    public function store(StoreSurveyRequest $request): JsonResponse
    {
        $survey = Survey::create([
            'user_id' => $request->user()->id,
            'answers' => $request->validated('answers'),
            'completed_at' => now(),
        ]);

        ActivityLog::create([
            'user_id' => $request->user()->id,
            'action' => 'survey_completed',
            'subject_type' => Survey::class,
            'subject_id' => $survey->id,
            'created_at' => now(),
        ]);

        return response()->json($survey, 201);
    }

    public function latest(Request $request): JsonResponse
    {
        $survey = $request->user()->surveys()->latest()->first();

        if (! $survey) {
            return response()->json([
                'message' => 'Belum ada survey.',
                'code' => 'NOT_FOUND',
            ], 404);
        }

        return response()->json($survey);
    }
}
