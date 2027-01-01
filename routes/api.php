<?php

use App\Http\Controllers\A2uiController;
use App\Http\Controllers\AgentController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\ExportController;
use App\Http\Controllers\Api\Admin\JobListingController;
use App\Http\Controllers\Api\Admin\LearningModuleController;
use App\Http\Controllers\Api\Admin\ModuleVideoController;
use App\Http\Controllers\Api\Admin\PlacementQuestionController;
use App\Http\Controllers\Api\Admin\StatsController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\Admin\VideoMaterialAdminController;
use App\Http\Controllers\Api\AgentController as ApiAgentController;
use App\Http\Controllers\Api\ApprovalController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\MaterialController;
use App\Http\Controllers\Api\PlacementFlowController;
use App\Http\Controllers\Api\RoadmapController;
use App\Http\Controllers\Api\SurveyController;
use App\Http\Controllers\Api\UserProfileController;
use App\Http\Controllers\Api\VideoMaterialController;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
});

Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::post('/surveys/next-question', [SurveyController::class, 'nextQuestion']);
    Route::post('/surveys', [SurveyController::class, 'store']);
    Route::get('/surveys/latest', [SurveyController::class, 'latest']);

    Route::get('/placement/fields', [PlacementFlowController::class, 'fields']);
    Route::post('/placement/questions', [PlacementFlowController::class, 'questions']);
    Route::post('/placement/evaluate', [PlacementFlowController::class, 'evaluate']);

    Route::post('/agent/runs', [ApiAgentController::class, 'store']);
    Route::get('/agent/runs/{run}', [ApiAgentController::class, 'show']);
    Route::post('/agent/runs/{run}/execute', [ApiAgentController::class, 'execute']);
    Route::post('/agent/runs/{run}/steps/{step}/retry', [ApiAgentController::class, 'retry']);

    Route::post('/agent/approvals/{approval}/decision', [ApprovalController::class, 'decide']);

    Route::get('/roadmaps/active', [RoadmapController::class, 'active']);
    Route::post('/roadmaps/{roadmap}/approve', [RoadmapController::class, 'approve']);
    Route::get('/roadmaps/{roadmap}/materials', [MaterialController::class, 'index']);
    Route::get('/roadmap-levels/{level}/lesson', [MaterialController::class, 'showLesson']);
    Route::post('/roadmap-levels/{level}/lesson/generate', [MaterialController::class, 'generateLesson']);
    Route::get('/roadmap-levels/{level}/pdf', [MaterialController::class, 'downloadPdf']);

    Route::get('/video-materials', [VideoMaterialController::class, 'index']);
    Route::get('/video-materials/{videoMaterial}', [VideoMaterialController::class, 'show']);

    Route::get('/jobs', [JobController::class, 'index']);
    Route::get('/jobs/ai-recommendations', [JobController::class, 'aiRecommendations']);

    Route::get('/profile', [UserProfileController::class, 'show']);
    Route::put('/profile', [UserProfileController::class, 'update']);
    Route::get('/progress', [UserProfileController::class, 'progress']);
    Route::post('/progress/complete-level', [UserProfileController::class, 'completeLevel']);
    Route::get('/streak', [UserProfileController::class, 'streak']);

    Route::middleware([EnsureUserIsAdmin::class, 'throttle:admin'])->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::patch('/users/{user}', [AdminUserController::class, 'update']);
        Route::patch('/users/{user}/quota', [AdminUserController::class, 'updateQuota']);
        Route::get('/jobs', [JobListingController::class, 'index']);
        Route::post('/jobs', [JobListingController::class, 'store']);
        Route::put('/jobs/{jobsListing}', [JobListingController::class, 'update']);
        Route::delete('/jobs/{jobsListing}', [JobListingController::class, 'destroy']);
        Route::get('/activity-logs', [StatsController::class, 'activityLogs']);
        Route::get('/stats', [StatsController::class, 'index']);
        Route::get('/export/users', [ExportController::class, 'users']);
        Route::get('/export/stats', [ExportController::class, 'stats']);

        Route::get('/modules', [LearningModuleController::class, 'index']);
        Route::post('/modules', [LearningModuleController::class, 'store']);
        Route::get('/modules/{learningModule}', [LearningModuleController::class, 'show']);
        Route::post('/modules/{learningModule}/publish', [LearningModuleController::class, 'publish']);
        Route::post('/modules/{learningModule}/unpublish', [LearningModuleController::class, 'unpublish']);
        Route::delete('/modules/{learningModule}', [LearningModuleController::class, 'destroy']);

        Route::get('/module-videos/suggestions', [ModuleVideoController::class, 'suggestions']);
        Route::post('/module-videos', [ModuleVideoController::class, 'store']);
        Route::post('/module-videos/command', [ModuleVideoController::class, 'command']);

        Route::get('/placement-questions', [PlacementQuestionController::class, 'index']);
        Route::post('/placement-questions', [PlacementQuestionController::class, 'store']);
        Route::delete('/placement-questions/{placementQuestion}', [PlacementQuestionController::class, 'destroy']);

        Route::get('/video-materials', [VideoMaterialAdminController::class, 'index']);
        Route::post('/video-materials', [VideoMaterialAdminController::class, 'store']);
        Route::get('/video-materials/{videoMaterial}', [VideoMaterialAdminController::class, 'show']);
        Route::post('/video-materials/{videoMaterial}/retry', [VideoMaterialAdminController::class, 'retry']);
        Route::post('/video-materials/{videoMaterial}/publish', [VideoMaterialAdminController::class, 'publish']);
        Route::post('/video-materials/{videoMaterial}/unpublish', [VideoMaterialAdminController::class, 'unpublish']);
        Route::delete('/video-materials/{videoMaterial}', [VideoMaterialAdminController::class, 'destroy']);
    });
});

Route::prefix('sdm')->group(function (): void {
    Route::get('/ping-gemini', function (GeminiService $gemini): JsonResponse {
        if (! $gemini->isConfigured()) {
            return response()->json([
                'ok' => false,
                'error' => 'GEMINI_API_KEY belum diatur di file .env.',
            ], 503);
        }

        $startedAt = microtime(true);

        try {
            $response = $gemini->generate(
                'Balas tepat dengan satu kata: PONG',
                [
                    'generationConfig' => [
                        'temperature' => 0,
                        'maxOutputTokens' => 16,
                    ],
                    'maxRetries' => 2,
                ],
            );

            $reply = $gemini->extractText($response);
            $latencyMs = (int) round((microtime(true) - $startedAt) * 1000);

            return response()->json([
                'ok' => true,
                'model' => $gemini->getModel(),
                'reply' => $reply,
                'latency_ms' => $latencyMs,
            ]);
        } catch (RuntimeException $e) {
            $status = in_array($e->getCode(), [429, 500, 502, 503, 504], true)
                ? $e->getCode()
                : 502;

            return response()->json([
                'ok' => false,
                'model' => $gemini->getModel(),
                'error' => $e->getMessage(),
            ], $status);
        }
    })->name('sdm.ping-gemini');

    Route::middleware(['throttle:sdm-agent'])->group(function (): void {
        Route::post('/agent/run', [AgentController::class, 'run'])->name('sdm.agent.run');
        Route::post('/agent/approvals/{approvalId}', [AgentController::class, 'approve'])
            ->whereNumber('approvalId')
            ->name('sdm.agent.approve');

        Route::post('/a2ui/generate', [A2uiController::class, 'generate'])->name('sdm.a2ui.generate');
        Route::post('/a2ui/action', [A2uiController::class, 'action'])->name('sdm.a2ui.action');
    });
});
