<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\AgentApproval;
use App\Models\AgentRun;
use App\Models\User;
use App\Services\AgentRunnerService;
use App\Services\SdmToolDefinitions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use RuntimeException;

class AgentController extends Controller
{
    public function __construct(
        private readonly AgentRunnerService $runner,
    ) {}

    /**
     * POST /api/sdm/agent/run
     * Menjalankan siklus agen AI Koko untuk peran dan prompt tertentu.
     */
    public function run(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'agent_role' => ['required', 'string', Rule::in(SdmToolDefinitions::ALLOWED_ROLES)],
            'prompt' => ['required', 'string', 'min:3', 'max:2000'],
        ]);

        $userId = $this->resolveAuthenticatedUserId($request);
        if ($userId === null) {
            return response()->json([
                'ok' => false,
                'error' => 'Sesi login diperlukan untuk menjalankan agen.',
            ], 401);
        }

        try {
            $run = $this->runner->startRun(
                $userId,
                (string) $validated['agent_role'],
                (string) $validated['prompt'],
            );

            return response()->json($this->formatRunResponse($run));
        } catch (RuntimeException $e) {
            $status = in_array($e->getCode(), [400, 403, 404, 409, 422, 429, 500, 502, 503, 504], true)
                ? $e->getCode()
                : 502;

            return response()->json([
                'ok' => false,
                'error' => $e->getMessage(),
            ], $status);
        }
    }

    /**
     * POST /api/sdm/agent/approvals/{approvalId}
     * Memproses keputusan pengguna (Setujui / Tolak) terhadap impact tool yang tertunda.
     */
    public function approve(Request $request, int $approvalId): JsonResponse
    {
        $validated = $request->validate([
            'approved' => ['required', 'boolean'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $userId = $this->resolveAuthenticatedUserId($request);
        if ($userId === null) {
            return response()->json([
                'ok' => false,
                'error' => 'Sesi login diperlukan untuk memproses persetujuan.',
            ], 401);
        }

        try {
            $run = $this->runner->resumeAfterApproval(
                $approvalId,
                (bool) $validated['approved'],
                $userId,
                isset($validated['note']) ? (string) $validated['note'] : null,
            );

            return response()->json($this->formatRunResponse($run));
        } catch (RuntimeException $e) {
            $status = in_array($e->getCode(), [400, 403, 404, 409, 422, 429, 500, 502, 503, 504], true)
                ? $e->getCode()
                : 502;

            return response()->json([
                'ok' => false,
                'error' => $e->getMessage(),
            ], $status);
        }
    }

    /**
     * Ambil user_id dari sesi login aktif.
     *
     * HOOK AUTH MULTI-USER (Sanctum / Google Login):
     * - Setelah memasang Laravel Sanctum atau Socialite (Google Login), tambahkan middleware
     *   `auth:sanctum` pada grup route di `routes/api.php`.
     * - `$request->user()` otomatis mengembalikan model User yang sedang login.
     * - Fallback demo di bawah HANYA berjalan pada environment `local`/`testing`
     *   agar demo SPA lokal tetap bisa menguji endpoint tanpa perlu token Sanctum terlebih dahulu.
     */
    private function resolveAuthenticatedUserId(Request $request): ?int
    {
        if ($request->user() !== null) {
            return (int) $request->user()->id;
        }

        if (app()->environment('local', 'testing')) {
            $demoUser = User::query()->firstOrCreate(
                ['email' => 'budi.smk@example.com'],
                [
                    'name' => 'Budi Santoso',
                    'password' => Hash::make('password-demo-sdm'),
                    'email_verified_at' => now(),
                ],
            );

            return (int) $demoUser->id;
        }

        return null;
    }

    /**
     * Format respons JSON yang bersih dan konsisten untuk frontend React.
     *
     * @return array<string, mixed>
     */
    private function formatRunResponse(AgentRun $run): array
    {
        $pendingApproval = $run->approvals
            ->firstWhere('decision', AgentApproval::DECISION_PENDING);

        return [
            'ok' => true,
            'run' => [
                'id' => $run->id,
                'agent_role' => $run->agent_role,
                'status' => $run->status,
                'turn_count' => $run->turn_count,
                'max_turns' => $run->max_turns,
                'final_output' => $run->final_output,
                'created_at' => $run->created_at?->toIso8601String(),
                'updated_at' => $run->updated_at?->toIso8601String(),
            ],
            'steps' => $run->steps->map(static fn ($step): array => [
                'id' => $step->id,
                'step_order' => $step->step_order,
                'tool_name' => $step->tool_name,
                'tool_args' => $step->tool_args,
                'tool_result' => $step->tool_result,
                'status' => $step->status,
            ])->values()->all(),
            'pending_approval' => $pendingApproval ? [
                'id' => $pendingApproval->id,
                'agent_run_id' => $pendingApproval->agent_run_id,
                'agent_step_id' => $pendingApproval->agent_step_id,
                'tool_name' => $pendingApproval->tool_name,
                'payload_preview' => $pendingApproval->payload_preview,
                'decision' => $pendingApproval->decision,
            ] : null,
        ];
    }
}
