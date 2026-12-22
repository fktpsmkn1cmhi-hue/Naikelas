<?php

namespace Tests\Unit;

use App\Models\Approval;
use App\Models\Survey;
use App\Models\User;
use App\Services\AgentOrchestrator;
use App\Services\ApprovalService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Tests\TestCase;

class ApprovalServiceTest extends TestCase
{
    use RefreshDatabase;

    private ApprovalService $service;

    private AgentOrchestrator $orchestrator;

    private User $user;

    private User $otherUser;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new ApprovalService;
        $this->orchestrator = new AgentOrchestrator;

        $this->user = User::create([
            'name' => 'Peserta',
            'email' => 'peserta@test.test',
            'password' => 'password',
            'role' => 'user',
        ]);

        $this->otherUser = User::create([
            'name' => 'Orang Lain',
            'email' => 'other@test.test',
            'password' => 'password',
            'role' => 'user',
        ]);
    }

    private function runFullAgent(): Approval
    {
        Survey::create([
            'user_id' => $this->user->id,
            'answers' => [
                'background' => 'Siswa SMK',
                'major' => 'RPL',
                'interest' => 'Web & Aplikasi Digital',
                'skills' => ['Dasar HTML & CSS'],
                'careerGoal' => 'Junior Web Developer',
                'weeklyHours' => '6–10 jam / minggu (Seimbang)',
            ],
            'completed_at' => now(),
        ]);

        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        foreach (['step-profile', 'step-jobs', 'step-gap', 'step-roadmap'] as $toolName) {
            $step = $run->steps->firstWhere('tool_name', $toolName);
            $this->orchestrator->executeStep($step);
        }

        return Approval::where('agent_run_id', $run->id)->firstOrFail();
    }

    public function test_approve_creates_roadmap(): void
    {
        $approval = $this->runFullAgent();

        $result = $this->service->decide($approval, $this->user, 'approved');

        $this->assertSame('approved', $result->decision);
        $this->assertNotNull($result->decided_at);

        $this->assertDatabaseHas('roadmaps', [
            'user_id' => $this->user->id,
            'approved' => true,
        ]);
    }

    public function test_approve_creates_five_roadmap_levels(): void
    {
        $approval = $this->runFullAgent();

        $this->service->decide($approval, $this->user, 'approved');

        $roadmap = $this->user->roadmaps()->latest()->first();
        $this->assertNotNull($roadmap);
        $this->assertCount(5, $roadmap->levels);
    }

    public function test_reject_does_not_create_roadmap(): void
    {
        $approval = $this->runFullAgent();

        $result = $this->service->decide($approval, $this->user, 'rejected');

        $this->assertSame('rejected', $result->decision);
        $this->assertDatabaseMissing('roadmaps', [
            'user_id' => $this->user->id,
        ]);
    }

    public function test_reject_marks_run_as_rejected(): void
    {
        $approval = $this->runFullAgent();

        $this->service->decide($approval, $this->user, 'rejected');

        $run = $approval->agentRun->fresh();
        $this->assertSame('rejected', $run->status);
    }

    public function test_other_user_cannot_decide(): void
    {
        $approval = $this->runFullAgent();

        $this->expectException(AccessDeniedHttpException::class);
        $this->service->decide($approval, $this->otherUser, 'approved');
    }

    public function test_cannot_decide_twice(): void
    {
        $approval = $this->runFullAgent();

        $this->service->decide($approval, $this->user, 'approved');

        $this->expectException(ConflictHttpException::class);
        $this->service->decide($approval->fresh(), $this->user, 'rejected');
    }

    public function test_invalid_decision_throws(): void
    {
        $approval = $this->runFullAgent();

        $this->expectException(\InvalidArgumentException::class);
        $this->service->decide($approval, $this->user, 'maybe');
    }

    public function test_approve_logs_activity(): void
    {
        $approval = $this->runFullAgent();

        $this->service->decide($approval, $this->user, 'approved');

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $this->user->id,
            'action' => 'roadmap_approved',
        ]);
    }

    public function test_reject_logs_activity(): void
    {
        $approval = $this->runFullAgent();

        $this->service->decide($approval, $this->user, 'rejected');

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $this->user->id,
            'action' => 'roadmap_rejected',
        ]);
    }
}
