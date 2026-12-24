<?php

use App\Http\Controllers\A2uiController;
use App\Http\Controllers\AgentController;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

Route::prefix('sdm')->group(function (): void {
    // Langkah 1: Tes koneksi Gemini API (server-side only)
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

    // Langkah 5: Endpoint Agen AI Multi-User dengan RateLimiter per user
    // HOOK AUTH: Saat Sanctum / Google Login aktif di produksi, tambahkan 'auth:sanctum' ke array middleware di bawah.
    Route::middleware(['throttle:sdm-agent'])->group(function (): void {
        Route::post('/agent/run', [AgentController::class, 'run'])->name('sdm.agent.run');
        Route::post('/agent/approvals/{approvalId}', [AgentController::class, 'approve'])
            ->whereNumber('approvalId')
            ->name('sdm.agent.approve');

        // Integrasi A2UI v1.0 (Agent-to-User Interface)
        Route::post('/a2ui/generate', [A2uiController::class, 'generate'])->name('sdm.a2ui.generate');
        Route::post('/a2ui/action', [A2uiController::class, 'action'])->name('sdm.a2ui.action');
    });
});
