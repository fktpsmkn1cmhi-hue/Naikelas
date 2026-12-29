<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StartRunRequest;
use App\Models\AgentRun;
use App\Models\AgentStep;
use App\Services\AgentOrchestrator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AgentController extends Controller
{
    public function __construct(
        private AgentOrchestrator $orchestrator,
    ) {}

    public function store(StartRunRequest $request): JsonResponse
    {
        try {
            $run = $this->orchestrator->startRun(
                $request->user(),
                $request->validated('goalText'),
            );

            return response()->json([
                'success' => true,
                'data' => $run->load('steps'),
                'message' => 'Agent run berhasil dibuat.',
            ], 201);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat agent run.',
                'code' => 'AGENT_ERROR',
            ], 500);
        }
    }

    public function show(Request $request, AgentRun $run): JsonResponse
    {
        if ($run->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $run->load(['steps', 'approvals']),
        ]);
    }

    public function execute(Request $request, AgentRun $run): JsonResponse
    {
        if ($run->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        $nextStep = $run->steps()
            ->whereIn('status', [AgentStep::STATUS_PENDING, 'running'])
            ->orderBy('order')
            ->first();

        if (! $nextStep) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak ada step yang bisa dijalankan.',
                'code' => 'NO_PENDING_STEP',
            ], 409);
        }

        if ($nextStep->status === 'running' && $nextStep->updated_at->lt(now()->subMinutes(5))) {
            $nextStep->update(['status' => AgentStep::STATUS_PENDING, 'summary' => null]);
        }

        try {
            $result = $this->orchestrator->executeStep($nextStep);

            return response()->json([
                'success' => true,
                'data' => $result,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menjalankan step.',
                'code' => 'STEP_ERROR',
            ], 500);
        }
    }

    public function retry(Request $request, AgentRun $run, AgentStep $step): JsonResponse
    {
        if ($run->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        if ($step->agent_run_id !== $run->id) {
            return response()->json([
                'success' => false,
                'message' => 'Step tidak ditemukan dalam run ini.',
                'code' => 'NOT_FOUND',
            ], 404);
        }

        if ($step->status !== 'failed') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya step berstatus failed yang bisa di-retry.',
                'code' => 'INVALID_STATE',
            ], 409);
        }

        try {
            $result = $this->orchestrator->retryStep($step);

            return response()->json([
                'success' => true,
                'data' => $result,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal retry step.',
                'code' => 'STEP_ERROR',
            ], 500);
        }
    }
}
