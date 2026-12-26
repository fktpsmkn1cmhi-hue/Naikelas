<?php

namespace Tests\Feature\Api;

use App\Models\AgentRun;
use App\Models\Approval;
use App\Models\Survey;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AgentApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private User $otherUser;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::create([
            'name' => 'Peserta',
            'email' => 'peserta@test.test',
            'password' => 'password',
            'role' => 'user',
        ]);

        $this->otherUser = User::create([
            'name' => 'Lain',
            'email' => 'other@test.test',
            'password' => 'password',
            'role' => 'user',
        ]);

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
    }

    public function test_create_run(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/agent/runs', [
                'goalText' => 'Saya ingin jadi web developer',
            ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonCount(4, 'data.steps')
            ->assertJsonPath('data.status', 'running');
    }

    public function test_create_run_validates_goal_text(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/agent/runs', [
                'goalText' => 'ab',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['goalText']);
    }

    public function test_create_run_requires_auth(): void
    {
        $response = $this->postJson('/api/agent/runs', [
            'goalText' => 'Saya ingin jadi web developer',
        ]);

        $response->assertStatus(401);
    }

    public function test_show_run(): void
    {
        $run = $this->createRun();

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson("/api/agent/runs/{$run->id}");

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.id', $run->id)
            ->assertJsonCount(4, 'data.steps');
    }

    public function test_show_run_forbidden_for_other_user(): void
    {
        $run = $this->createRun();

        $response = $this->actingAs($this->otherUser, 'sanctum')
            ->getJson("/api/agent/runs/{$run->id}");

        $response->assertStatus(403)
            ->assertJson(['success' => false]);
    }

    public function test_execute_step(): void
    {
        $run = $this->createRun();

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/runs/{$run->id}/execute");

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.status', 'completed')
            ->assertJsonPath('data.tool_name', 'step-profile');
    }

    public function test_execute_all_four_steps(): void
    {
        $run = $this->createRun();

        for ($i = 0; $i < 4; $i++) {
            $response = $this->actingAs($this->user, 'sanctum')
                ->postJson("/api/agent/runs/{$run->id}/execute");

            $response->assertOk()
                ->assertJson(['success' => true])
                ->assertJsonPath('data.status', 'completed');
        }

        $run->refresh();
        $this->assertSame('completed', $run->status);
        $this->assertDatabaseHas('approvals', ['agent_run_id' => $run->id]);
    }

    public function test_execute_returns_409_when_no_pending_step(): void
    {
        $run = $this->createRun();

        for ($i = 0; $i < 4; $i++) {
            $this->actingAs($this->user, 'sanctum')
                ->postJson("/api/agent/runs/{$run->id}/execute");
        }

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/runs/{$run->id}/execute");

        $response->assertStatus(409)
            ->assertJson(['success' => false]);
    }

    public function test_retry_step_on_failed(): void
    {
        $run = $this->createRun();
        $step = $run->steps()->where('order', 1)->first();
        $step->update(['status' => 'failed', 'summary' => 'Gagal']);
        $run->update(['status' => 'failed']);

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/runs/{$run->id}/steps/{$step->id}/retry");

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.status', 'completed');
    }

    public function test_retry_step_returns_409_if_not_failed(): void
    {
        $run = $this->createRun();
        $step = $run->steps()->where('order', 1)->first();

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/runs/{$run->id}/steps/{$step->id}/retry");

        $response->assertStatus(409)
            ->assertJson(['success' => false]);
    }

    public function test_approve_decision(): void
    {
        $run = $this->createRun();

        for ($i = 0; $i < 4; $i++) {
            $this->actingAs($this->user, 'sanctum')
                ->postJson("/api/agent/runs/{$run->id}/execute");
        }

        $approval = Approval::where('agent_run_id', $run->id)->first();

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/approvals/{$approval->id}/decision", [
                'decision' => 'approved',
            ]);

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.decision', 'approved');

        $this->assertDatabaseHas('roadmaps', [
            'user_id' => $this->user->id,
            'approved' => true,
        ]);
    }

    public function test_reject_decision(): void
    {
        $run = $this->createRun();

        for ($i = 0; $i < 4; $i++) {
            $this->actingAs($this->user, 'sanctum')
                ->postJson("/api/agent/runs/{$run->id}/execute");
        }

        $approval = Approval::where('agent_run_id', $run->id)->first();

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/approvals/{$approval->id}/decision", [
                'decision' => 'rejected',
            ]);

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.decision', 'rejected');

        $this->assertDatabaseMissing('roadmaps', [
            'user_id' => $this->user->id,
        ]);
    }

    public function test_approval_forbidden_for_other_user(): void
    {
        $run = $this->createRun();

        for ($i = 0; $i < 4; $i++) {
            $this->actingAs($this->user, 'sanctum')
                ->postJson("/api/agent/runs/{$run->id}/execute");
        }

        $approval = Approval::where('agent_run_id', $run->id)->first();

        $response = $this->actingAs($this->otherUser, 'sanctum')
            ->postJson("/api/agent/approvals/{$approval->id}/decision", [
                'decision' => 'approved',
            ]);

        $response->assertStatus(403)
            ->assertJson(['success' => false]);
    }

    public function test_approval_cannot_decide_twice(): void
    {
        $run = $this->createRun();

        for ($i = 0; $i < 4; $i++) {
            $this->actingAs($this->user, 'sanctum')
                ->postJson("/api/agent/runs/{$run->id}/execute");
        }

        $approval = Approval::where('agent_run_id', $run->id)->first();

        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/approvals/{$approval->id}/decision", [
                'decision' => 'approved',
            ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/approvals/{$approval->id}/decision", [
                'decision' => 'rejected',
            ]);

        $response->assertStatus(409)
            ->assertJson(['success' => false]);
    }

    public function test_survey_store(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/surveys', [
                'answers' => [
                    'background' => 'Siswa SMK',
                    'major' => 'RPL',
                    'interest' => 'Web & Aplikasi Digital',
                    'skills' => ['Dasar HTML & CSS'],
                    'careerGoal' => 'Junior Web Developer',
                    'weeklyHours' => '6–10 jam / minggu (Seimbang)',
                ],
            ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.user_id', $this->user->id);
    }

    public function test_survey_latest(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/surveys/latest');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.user_id', $this->user->id);
    }

    public function test_survey_latest_returns_404_when_none(): void
    {
        $response = $this->actingAs($this->otherUser, 'sanctum')
            ->getJson('/api/surveys/latest');

        $response->assertStatus(404)
            ->assertJson(['success' => false]);
    }

    public function test_roadmap_active_returns_404_when_none(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/roadmaps/active');

        $response->assertStatus(404)
            ->assertJson(['success' => false]);
    }

    public function test_roadmap_active_returns_approved_roadmap(): void
    {
        $run = $this->createRun();

        for ($i = 0; $i < 4; $i++) {
            $this->actingAs($this->user, 'sanctum')
                ->postJson("/api/agent/runs/{$run->id}/execute");
        }

        $approval = Approval::where('agent_run_id', $run->id)->first();
        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/agent/approvals/{$approval->id}/decision", [
                'decision' => 'approved',
            ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/roadmaps/active');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.approved', true)
            ->assertJsonCount(5, 'data.levels');
    }

    private function createRun(): AgentRun
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/agent/runs', [
                'goalText' => 'Saya ingin jadi web developer',
            ]);

        return AgentRun::find($response->json('data.id'));
    }
}
