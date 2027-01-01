<?php

namespace Tests\Unit;

use App\Models\AgentRun;
use App\Models\JobListing;
use App\Models\Survey;
use App\Models\User;
use App\Services\AgentOrchestrator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class AgentOrchestratorTest extends TestCase
{
    use RefreshDatabase;

    private AgentOrchestrator $orchestrator;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->orchestrator = new AgentOrchestrator;
        $this->user = User::create([
            'name' => 'Test Peserta',
            'email' => 'peserta@test.test',
            'password' => 'password',
            'role' => 'user',
        ]);
    }

    public function test_start_run_creates_run_with_four_steps(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        $this->assertInstanceOf(AgentRun::class, $run);
        $this->assertSame('running', $run->status);
        $this->assertCount(4, $run->steps);
    }

    public function test_start_run_first_step_is_running(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        $this->assertSame('running', $run->steps[0]->status);
        $this->assertSame('step-profile', $run->steps[0]->tool_name);
    }

    public function test_start_run_other_steps_are_waiting(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        for ($i = 1; $i < 4; $i++) {
            $this->assertSame('pending', $run->steps[$i]->status, "Step {$i} should be pending");
        }
    }

    public function test_start_run_validates_min_length(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->orchestrator->startRun($this->user, 'abc');
    }

    public function test_start_run_validates_max_length(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->orchestrator->startRun($this->user, str_repeat('a', 501));
    }

    public function test_start_run_logs_activity(): void
    {
        $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $this->user->id,
            'action' => 'agent_run_started',
        ]);
    }

    public function test_execute_step_profile_completes(): void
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
        $step = $run->steps->firstWhere('tool_name', 'step-profile');

        $result = $this->orchestrator->executeStep($step);

        $this->assertSame('completed', $result->status);
        $this->assertNotNull($result->output);
        $this->assertSame('Web & Aplikasi Digital', $result->output['trackName']);
    }

    public function test_execute_step_profile_without_survey_uses_goal_text(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi desain grafis');
        $step = $run->steps->firstWhere('tool_name', 'step-profile');

        $result = $this->orchestrator->executeStep($step);

        $this->assertSame('completed', $result->status);
        $this->assertSame('Desain Grafis & Konten Sosial Media', $result->output['trackName']);
    }

    public function test_execute_step_profile_updates_run_track(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');
        $step = $run->steps->firstWhere('tool_name', 'step-profile');

        $this->orchestrator->executeStep($step);
        $run->refresh();

        $this->assertNotNull($run->track_name);
        $this->assertNotNull($run->target_role);
    }

    public function test_execute_step_jobs_returns_items(): void
    {
        JobListing::factory()->count(3)
            ->track('Web & Aplikasi Digital')
            ->create();

        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        $profileStep = $run->steps->firstWhere('tool_name', 'step-profile');
        $this->orchestrator->executeStep($profileStep);

        $jobsStep = $run->steps->firstWhere('tool_name', 'step-jobs');
        $result = $this->orchestrator->executeStep($jobsStep);

        $this->assertSame('completed', $result->status);
        $this->assertArrayHasKey('items', $result->output);
        $this->assertNotEmpty($result->output['items']);
    }

    public function test_execute_step_gap_computes_missing_skills(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        $profileStep = $run->steps->firstWhere('tool_name', 'step-profile');
        $this->orchestrator->executeStep($profileStep);

        $gapStep = $run->steps->firstWhere('tool_name', 'step-gap');
        $result = $this->orchestrator->executeStep($gapStep);

        $this->assertSame('completed', $result->status);
        $this->assertArrayHasKey('matchPercent', $result->output);
        $this->assertArrayHasKey('missingSkills', $result->output);
    }

    public function test_execute_step_roadmap_creates_approval(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        foreach (['step-profile', 'step-jobs', 'step-gap', 'step-roadmap'] as $toolName) {
            $step = $run->steps->firstWhere('tool_name', $toolName);
            $this->orchestrator->executeStep($step);
        }

        $this->assertDatabaseHas('approvals', [
            'agent_run_id' => $run->id,
            'action_type' => 'save_roadmap',
            'decision' => null,
        ]);
    }

    public function test_execute_all_steps_marks_run_completed(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');

        foreach (['step-profile', 'step-jobs', 'step-gap', 'step-roadmap'] as $toolName) {
            $step = $run->steps->firstWhere('tool_name', $toolName);
            $this->orchestrator->executeStep($step);
        }

        $run->refresh();
        $this->assertSame('completed', $run->status);
    }

    public function test_retry_step_only_works_on_failed(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');
        $step = $run->steps->firstWhere('tool_name', 'step-profile');

        $this->orchestrator->executeStep($step);

        $this->expectException(InvalidArgumentException::class);
        $this->orchestrator->retryStep($step->fresh());
    }

    public function test_execute_step_logs_activity(): void
    {
        $run = $this->orchestrator->startRun($this->user, 'Saya ingin jadi web developer');
        $step = $run->steps->firstWhere('tool_name', 'step-profile');

        $this->orchestrator->executeStep($step);

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $this->user->id,
            'action' => 'step_completed',
        ]);
    }
}
