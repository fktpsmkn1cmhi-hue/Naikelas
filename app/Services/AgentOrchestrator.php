<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\AgentRun;
use App\Models\AgentStep;
use App\Models\Approval;
use App\Models\User;
use App\Services\Agent\Tools\AnalisisSurvei;
use App\Services\Agent\Tools\CariLowongan;
use App\Services\Agent\Tools\SusunRoadmap;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class AgentOrchestrator
{
    private const STEPS = [
        ['order' => 1, 'title' => 'Cek profil & riwayat belajar', 'tool_name' => 'step-profile'],
        ['order' => 2, 'title' => 'Cari lowongan target yang relevan', 'tool_name' => 'step-jobs'],
        ['order' => 3, 'title' => 'Hitung skill yang masih kurang', 'tool_name' => 'step-gap'],
        ['order' => 4, 'title' => 'Susun draf roadmap 5 level', 'tool_name' => 'step-roadmap'],
    ];

    private AnalisisSurvei $analisis;

    private CariLowongan $cariLowongan;

    private SusunRoadmap $susunRoadmap;

    public function __construct(
        ?AnalisisSurvei $analisis = null,
        ?CariLowongan $cariLowongan = null,
        ?SusunRoadmap $susunRoadmap = null,
    ) {
        $this->analisis = $analisis ?? new AnalisisSurvei;
        $this->cariLowongan = $cariLowongan ?? new CariLowongan;
        $this->susunRoadmap = $susunRoadmap ?? new SusunRoadmap;
    }

    public function startRun(User $user, string $goalText): AgentRun
    {
        $goalText = trim($goalText);
        $length = mb_strlen($goalText);

        if ($length < 5 || $length > 500) {
            throw new InvalidArgumentException('goalText harus antara 5–500 karakter.');
        }

        return DB::transaction(function () use ($user, $goalText) {
            $run = AgentRun::create([
                'user_id' => $user->id,
                'goal_text' => $goalText,
                'status' => 'running',
            ]);

            foreach (self::STEPS as $i => $step) {
                $run->steps()->create([
                    'order' => $step['order'],
                    'title' => $step['title'],
                    'tool_name' => $step['tool_name'],
                    'status' => $i === 0 ? 'running' : AgentStep::STATUS_PENDING,
                ]);
            }

            $run->load('steps');

            ActivityLog::create([
                'user_id' => $user->id,
                'action' => 'agent_run_started',
                'subject_type' => AgentRun::class,
                'subject_id' => $run->id,
                'meta' => ['goal_text' => $goalText],
                'created_at' => now(),
            ]);

            return $run;
        });
    }

    public function executeStep(AgentStep $step): AgentStep
    {
        $step->update(['status' => 'running']);

        try {
            $output = $this->dispatch($step);

            $step->update([
                'status' => 'completed',
                'summary' => $this->buildSummary($step, $output),
                'output' => $output,
            ]);

            $run = $step->agentRun;

            if ($step->tool_name === 'step-profile') {
                $run->update([
                    'track_name' => $output['trackName'] ?? null,
                    'target_role' => $output['targetRole'] ?? null,
                ]);
            }

            if ($step->tool_name === 'step-roadmap') {
                $this->createApproval($run, $step, $output);
                $run->update(['status' => 'completed']);
            }

            ActivityLog::create([
                'user_id' => $run->user_id,
                'action' => 'step_completed',
                'subject_type' => AgentStep::class,
                'subject_id' => $step->id,
                'meta' => ['tool_name' => $step->tool_name],
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            $step->update([
                'status' => 'failed',
                'summary' => 'Gagal: '.$e->getMessage(),
            ]);

            $step->agentRun->update(['status' => 'failed']);
        }

        return $step->fresh();
    }

    public function retryStep(AgentStep $step): AgentStep
    {
        if ($step->status !== 'failed') {
            throw new InvalidArgumentException('Hanya step berstatus failed yang bisa di-retry.');
        }

        $step->agentRun->update(['status' => 'running']);

        return $this->executeStep($step);
    }

    /**
     * @return array<string, mixed>
     */
    private function dispatch(AgentStep $step): array
    {
        $run = $step->agentRun;

        return match ($step->tool_name) {
            'step-profile' => $this->runProfile($run),
            'step-jobs' => $this->runJobs($run),
            'step-gap' => $this->runGap($run),
            'step-roadmap' => $this->runRoadmap($run),
            default => throw new InvalidArgumentException("Unknown tool: {$step->tool_name}"),
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function runProfile(AgentRun $run): array
    {
        $survey = $run->user->surveys()->latest()->first();

        $answers = $survey?->answers ?? [];

        if (empty($answers)) {
            $trackName = $this->analisis->inferTrack($run->goal_text);
            $targetRole = $this->analisis->extractTargetRole($run->goal_text, $trackName);
            $weeklyHours = $this->analisis->inferHours($run->goal_text);

            $answers = [
                'background' => 'Belum diketahui',
                'major' => 'Umum',
                'interest' => $trackName,
                'skills' => ['Belum ada, mulai dari nol'],
                'careerGoal' => $targetRole,
                'weeklyHours' => $weeklyHours,
            ];
        }

        return $this->analisis->analyze($answers);
    }

    /**
     * @return array<string, mixed>
     */
    private function runJobs(AgentRun $run): array
    {
        $targetRole = $run->target_role ?? 'Junior Web Developer';

        return $this->cariLowongan->search($targetRole);
    }

    /**
     * @return array<string, mixed>
     */
    private function runGap(AgentRun $run): array
    {
        $profileStep = $run->steps()->where('tool_name', 'step-profile')->first();
        $profileOutput = $profileStep?->output ?? [];

        $jobMatch = $profileOutput['targetJobMatch'] ?? [];

        return [
            'targetRole' => $jobMatch['targetRole'] ?? $run->target_role ?? 'Junior Web Developer',
            'matchPercent' => $jobMatch['matchPercent'] ?? 28,
            'ownedSkills' => $jobMatch['ownedSkills'] ?? [],
            'missingSkills' => $jobMatch['missingSkills'] ?? [],
            'missingCount' => count($jobMatch['missingSkills'] ?? []),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function runRoadmap(AgentRun $run): array
    {
        $profileStep = $run->steps()->where('tool_name', 'step-profile')->first();
        $profileOutput = $profileStep?->output ?? [];

        $survey = $run->user->surveys()->latest()->first();
        $answers = $survey?->answers ?? [];

        if (empty($answers) && ! empty($profileOutput)) {
            $answers = [
                'interest' => $profileOutput['trackName'] ?? 'Web & Aplikasi Digital',
                'skills' => $profileOutput['currentSkills'] ?? ['Belum ada, mulai dari nol'],
                'careerGoal' => $profileOutput['targetRole'] ?? 'Junior Web Developer',
                'weeklyHours' => $profileOutput['weeklyHours'] ?? '6–10 jam / minggu (Seimbang)',
            ];
        }

        $existingVersion = $run->user->roadmaps()->max('version') ?? 0;

        return $this->susunRoadmap->generate($answers, '', $existingVersion + 1);
    }

    private function createApproval(AgentRun $run, AgentStep $step, array $output): void
    {
        $gapStep = $run->steps()->where('tool_name', 'step-gap')->first();
        $gapOutput = $gapStep?->output ?? [];

        Approval::create([
            'agent_run_id' => $run->id,
            'user_id' => $run->user_id,
            'action_type' => 'save_roadmap',
            'title' => 'Simpan roadmap ini?',
            'payload' => [
                'targetRole' => $output['careerGoal'] ?? $run->target_role,
                'matchPercent' => $gapOutput['matchPercent'] ?? 28,
                'missingSkills' => $gapOutput['missingSkills'] ?? [],
                'totalWeeks' => $output['totalWeeks'] ?? 0,
                'weeklyTargetSessions' => $output['weeklyTargetSessions'] ?? 3,
                'levelsCount' => count($output['levels'] ?? []),
                'whatWillBeDone' => 'Menyimpan roadmap '.count($output['levels'] ?? []).' level untuk posisi '.($output['careerGoal'] ?? ''),
                'reason' => 'Jalur '.($output['trackName'] ?? '').' dengan ritme '.($output['weeklyHours'] ?? ''),
                'proposedRoadmap' => $output,
            ],
        ]);
    }

    /**
     * @param  array<string, mixed>  $output
     */
    private function buildSummary(AgentStep $step, array $output): string
    {
        return match ($step->tool_name) {
            'step-profile' => 'Profil dibaca. Track: '.($output['trackName'] ?? '-').'. Target: '.($output['targetRole'] ?? '-').'.',
            'step-jobs' => 'Ditemukan '.count($output['items'] ?? []).' lowongan relevan.',
            'step-gap' => 'Kecocokan '.($output['matchPercent'] ?? 0).'%. Masih perlu '.($output['missingCount'] ?? 0).' skill.',
            'step-roadmap' => 'Draf roadmap v'.($output['version'] ?? 1).' ('.count($output['levels'] ?? []).' level, ±'.($output['totalWeeks'] ?? 0).' minggu) siap ditinjau.',
            default => 'Langkah selesai.',
        };
    }
}
