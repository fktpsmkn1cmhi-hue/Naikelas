<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Approval;
use App\Models\Roadmap;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class ApprovalService
{
    public function decide(Approval $approval, User $user, string $decision): Approval
    {
        if ($approval->user_id !== $user->id) {
            throw new AccessDeniedHttpException('Hanya pemilik run yang boleh memutuskan approval.');
        }

        if ($approval->decision !== null) {
            throw new ConflictHttpException('Approval sudah diputuskan sebelumnya.');
        }

        if (! in_array($decision, ['approved', 'rejected'], true)) {
            throw new \InvalidArgumentException('Decision harus "approved" atau "rejected".');
        }

        return DB::transaction(function () use ($approval, $user, $decision) {
            $approval->update([
                'decision' => $decision,
                'decided_at' => now(),
            ]);

            if ($decision === 'approved') {
                $this->persistRoadmap($approval);
            } else {
                $approval->agentRun->update(['status' => 'rejected']);
            }

            ActivityLog::create([
                'user_id' => $user->id,
                'action' => $decision === 'approved' ? 'roadmap_approved' : 'roadmap_rejected',
                'subject_type' => Approval::class,
                'subject_id' => $approval->id,
                'meta' => [
                    'agent_run_id' => $approval->agent_run_id,
                    'action_type' => $approval->action_type,
                ],
                'created_at' => now(),
            ]);

            return $approval->fresh();
        });
    }

    private function persistRoadmap(Approval $approval): void
    {
        $run = $approval->agentRun;
        $roadmapStep = $run->steps()->where('tool_name', 'step-roadmap')->first();
        $data = $roadmapStep?->output ?? [];
        $payload = $approval->payload ?? [];
        $proposedRoadmap = $payload['proposedRoadmap'] ?? $data;

        if (empty($proposedRoadmap) || empty($proposedRoadmap['levels'])) {
            return;
        }

        $survey = $run->user->surveys()->latest()->first();

        $roadmap = Roadmap::create([
            'user_id' => $run->user_id,
            'survey_id' => $survey?->id ?? 0,
            'version' => $proposedRoadmap['version'] ?? 1,
            'track_name' => $proposedRoadmap['trackName'] ?? '',
            'career_goal' => $proposedRoadmap['careerGoal'] ?? '',
            'weekly_hours' => $proposedRoadmap['weeklyHours'] ?? '',
            'weekly_target_sessions' => $proposedRoadmap['weeklyTargetSessions'] ?? 3,
            'total_weeks' => $proposedRoadmap['totalWeeks'] ?? 0,
            'revision_note' => $proposedRoadmap['revisionNote'] ?? null,
            'approved' => true,
            'summary' => $proposedRoadmap['summary'] ?? '',
            'target_job_match' => $proposedRoadmap['targetJobMatch'] ?? [],
        ]);

        foreach ($proposedRoadmap['levels'] as $level) {
            $roadmap->levels()->create([
                'level' => $level['level'],
                'title' => $level['title'],
                'target_skills' => $level['targetSkills'],
                'weeks' => $level['weeks'],
                'status' => $level['status'],
                'description' => $level['description'],
                'koko_reason' => $level['kokoReason'],
            ]);
        }
    }
}
