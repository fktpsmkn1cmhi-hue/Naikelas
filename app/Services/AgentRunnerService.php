<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\AgentApproval;
use App\Models\AgentRun;
use App\Models\AgentStep;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class AgentRunnerService
{
    public function __construct(
        private readonly GeminiService $gemini,
        private readonly SdmToolExecutor $executor,
    ) {}

    /**
     * Mulai sesi eksekusi agen baru dan jalankan loop multi-turn sampai selesai atau menunggu persetujuan.
     */
    public function startRun(int $userId, string $agentRole, string $prompt): AgentRun
    {
        $maxTurns = $this->gemini->getMaxTurns();

        $run = AgentRun::query()->create([
            'user_id' => $userId,
            'agent_role' => $agentRole,
            'status' => AgentRun::STATUS_RUNNING,
            'turn_count' => 0,
            'max_turns' => $maxTurns,
            'conversation_history' => [
                [
                    'role' => 'user',
                    'parts' => [['text' => trim($prompt)]],
                ],
            ],
            'final_output' => null,
        ]);

        return $this->continueLoop($run);
    }

    /**
     * Lanjutkan atau hentikan run agen setelah pengguna memberi keputusan pada kartu persetujuan.
     */
    public function resumeAfterApproval(int $approvalId, bool $approved, int $userId, ?string $note = null): AgentRun
    {
        /** @var AgentApproval|null $approval */
        $approval = AgentApproval::query()
            ->with(['run', 'step'])
            ->find($approvalId);

        if (! $approval || ! $approval->run || ! $approval->step) {
            throw new RuntimeException('Permintaan persetujuan tidak ditemukan.', 404);
        }

        $run = $approval->run;
        $step = $approval->step;

        if ((int) $run->user_id !== $userId) {
            throw new RuntimeException('Kamu tidak memiliki akses ke permintaan persetujuan ini.', 403);
        }

        if ($approval->decision !== AgentApproval::DECISION_PENDING) {
            throw new RuntimeException('Permintaan persetujuan ini sudah diputuskan sebelumnya.', 409);
        }

        if (! $approved) {
            $reason = trim((string) ($note ?? 'Aksi ditolak oleh pengguna.'));

            $approval->update([
                'decision' => AgentApproval::DECISION_REJECTED,
                'decided_at' => now(),
            ]);

            $step->update([
                'status' => AgentStep::STATUS_REJECTED,
                'tool_result' => [
                    'rejected_by_user' => true,
                    'reason' => $reason,
                ],
            ]);

            $run->update([
                'status' => AgentRun::STATUS_REJECTED,
                'final_output' => "Aksi \"{$step->tool_name}\" dibatalkan sesuai keputusanmu. Tidak ada perubahan yang disimpan.",
            ]);

            return $run->fresh(['steps', 'approvals']);
        }

        // Pengguna MENYETUJUI: eksekusi tool berdampak lalu lanjutkan loop Gemini untuk ringkasan akhir
        $approval->update([
            'decision' => AgentApproval::DECISION_APPROVED,
            'decided_at' => now(),
        ]);

        try {
            $toolResult = $this->executor->execute(
                $userId,
                $step->tool_name,
                is_array($step->tool_args) ? $step->tool_args : [],
            );

            $step->update([
                'status' => AgentStep::STATUS_COMPLETED,
                'tool_result' => $toolResult,
            ]);
        } catch (Throwable $e) {
            $step->update([
                'status' => AgentStep::STATUS_FAILED,
                'tool_result' => ['error' => $e->getMessage()],
            ]);

            $run->update([
                'status' => AgentRun::STATUS_FAILED,
                'final_output' => 'Gagal menjalankan aksi yang disetujui: '.$e->getMessage(),
            ]);

            throw new RuntimeException('Gagal mengeksekusi aksi setelah persetujuan: '.$e->getMessage(), 500, $e);
        }

        $history = is_array($run->conversation_history) ? $run->conversation_history : [];
        $history[] = [
            'role' => 'user',
            'parts' => [
                [
                    'functionResponse' => [
                        'name' => $step->tool_name,
                        'response' => [
                            'approved_by_user' => true,
                            'result' => $toolResult,
                        ],
                    ],
                ],
            ],
        ];

        $run->update([
            'status' => AgentRun::STATUS_RUNNING,
            'conversation_history' => $history,
        ]);

        return $this->continueLoop($run);
    }

    /**
     * Loop multi-turn Gemini -> functionCall -> eksekusi tool -> functionResponse.
     */
    private function continueLoop(AgentRun $run): AgentRun
    {
        $history = is_array($run->conversation_history) ? $run->conversation_history : [];
        $systemInstruction = SdmToolDefinitions::systemInstructionFor($run->agent_role);
        $stepOrder = (int) $run->steps()->max('step_order');

        try {
            while ($run->turn_count < $run->max_turns) {
                $response = $this->gemini->generate($history, [
                    'systemInstruction' => $systemInstruction,
                    'tools' => SdmToolDefinitions::all(),
                ]);

                $run->turn_count++;

                $modelContent = $response['candidates'][0]['content'] ?? null;
                if (is_array($modelContent)) {
                    $history[] = $modelContent;
                }

                $functionCalls = $this->gemini->extractFunctionCalls($response);

                // Tidak ada function call -> jawaban final sudah siap
                if ($functionCalls === []) {
                    $finalText = $this->gemini->extractText($response);

                    $run->update([
                        'status' => AgentRun::STATUS_COMPLETED,
                        'turn_count' => $run->turn_count,
                        'conversation_history' => $history,
                        'final_output' => $finalText !== '' ? $finalText : 'Rencana agen selesai dijalankan.',
                    ]);

                    return $run->fresh(['steps', 'approvals']);
                }

                $functionResponseParts = [];

                foreach ($functionCalls as $call) {
                    $stepOrder++;
                    $toolName = $call['name'];
                    $toolArgs = $call['args'];

                    // Jika menemui IMPACT TOOL -> hentikan loop & minta persetujuan pengguna
                    if (SdmToolDefinitions::isImpactTool($toolName)) {
                        $step = AgentStep::query()->create([
                            'agent_run_id' => $run->id,
                            'step_order' => $stepOrder,
                            'tool_name' => $toolName,
                            'tool_args' => $toolArgs,
                            'tool_result' => null,
                            'status' => AgentStep::STATUS_WAITING_APPROVAL,
                        ]);

                        $preview = $this->executor->buildApprovalPreview(
                            (int) $run->user_id,
                            $toolName,
                            $toolArgs,
                        );

                        AgentApproval::query()->create([
                            'agent_run_id' => $run->id,
                            'agent_step_id' => $step->id,
                            'tool_name' => $toolName,
                            'payload_preview' => $preview,
                            'decision' => AgentApproval::DECISION_PENDING,
                            'decided_at' => null,
                        ]);

                        $run->update([
                            'status' => AgentRun::STATUS_WAITING_APPROVAL,
                            'turn_count' => $run->turn_count,
                            'conversation_history' => $history,
                            'final_output' => $preview['what_will_be_done'] ?? 'Menunggu persetujuanmu sebelum melanjutkan.',
                        ]);

                        return $run->fresh(['steps', 'approvals']);
                    }

                    // Tool non-impact -> eksekusi langsung & kirim functionResponse kembali ke Gemini
                    $step = AgentStep::query()->create([
                        'agent_run_id' => $run->id,
                        'step_order' => $stepOrder,
                        'tool_name' => $toolName,
                        'tool_args' => $toolArgs,
                        'tool_result' => null,
                        'status' => AgentStep::STATUS_PENDING,
                    ]);

                    try {
                        $result = $this->executor->execute((int) $run->user_id, $toolName, $toolArgs);
                        $step->update([
                            'status' => AgentStep::STATUS_COMPLETED,
                            'tool_result' => $result,
                        ]);

                        $functionResponseParts[] = [
                            'functionResponse' => [
                                'name' => $toolName,
                                'response' => ['result' => $result],
                            ],
                        ];
                    } catch (Throwable $toolError) {
                        $errorPayload = ['error' => $toolError->getMessage()];
                        $step->update([
                            'status' => AgentStep::STATUS_FAILED,
                            'tool_result' => $errorPayload,
                        ]);

                        $functionResponseParts[] = [
                            'functionResponse' => [
                                'name' => $toolName,
                                'response' => $errorPayload,
                            ],
                        ];
                    }
                }

                $history[] = [
                    'role' => 'user',
                    'parts' => $functionResponseParts,
                ];

                $run->update([
                    'turn_count' => $run->turn_count,
                    'conversation_history' => $history,
                ]);
            }

            // Batas max_turns tercapai
            $run->update([
                'status' => AgentRun::STATUS_COMPLETED,
                'conversation_history' => $history,
                'final_output' => 'Agen mencapai batas maksimum putaran ('.$run->max_turns.'). Ringkasan langkah yang sudah dijalankan dapat dilihat di daftar langkah.',
            ]);

            return $run->fresh(['steps', 'approvals']);
        } catch (Throwable $e) {
            Log::error('AgentRunnerService failed', [
                'agent_run_id' => $run->id,
                'user_id' => $run->user_id,
                'message' => $e->getMessage(),
            ]);

            $run->update([
                'status' => AgentRun::STATUS_FAILED,
                'conversation_history' => $history,
                'final_output' => 'Terjadi kendala saat menjalankan agen: '.$e->getMessage(),
            ]);

            throw new RuntimeException($e->getMessage(), $e->getCode() ?: 502, $e);
        }
    }
}
