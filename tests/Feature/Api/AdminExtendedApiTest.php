<?php

namespace Tests\Feature\Api;

use App\Models\ActivityLog;
use App\Models\JobListing;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminExtendedApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();

        $this->admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@test.test',
            'password' => 'password',
        ]);
        $this->admin->forceFill(['role' => 'admin'])->save();

        $this->user = User::create([
            'name' => 'Peserta',
            'email' => 'peserta@test.test',
            'password' => 'password',
        ]);
    }

    // --- Dashboard ---

    public function test_admin_can_view_dashboard(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/dashboard');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data' => ['totalUsers', 'activeUsers', 'totalRuns', 'approvalRate', 'totalQuotaUsed']]);
    }

    public function test_non_admin_cannot_view_dashboard(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertStatus(403)
            ->assertJson(['success' => false]);
    }

    // --- Jobs CRUD ---

    public function test_admin_can_list_jobs(): void
    {
        JobListing::create([
            'title' => 'Web Dev',
            'company' => 'PT Test',
            'location' => 'Jakarta',
            'track' => 'Web & Aplikasi Digital',
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/jobs');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data', 'current_page']);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_admin_can_create_job(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/admin/jobs', [
                'title' => 'Junior Front-End',
                'company' => 'PT Karya',
                'location' => 'Bandung',
                'type' => 'Magang',
                'track' => 'Web & Aplikasi Digital',
                'salary' => 'Rp 3.000.000',
            ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.title', 'Junior Front-End')
            ->assertJsonPath('data.track', 'Web & Aplikasi Digital');

        $this->assertDatabaseHas('jobs_listing', ['title' => 'Junior Front-End']);
    }

    public function test_create_job_validation_error(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/admin/jobs', [
                'title' => '',
                'company' => '',
                'location' => '',
                'track' => 'Invalid Track',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'company', 'location', 'track']);
    }

    public function test_admin_can_update_job(): void
    {
        $job = JobListing::create([
            'title' => 'Old Title',
            'company' => 'PT Test',
            'location' => 'Jakarta',
            'track' => 'Web & Aplikasi Digital',
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/admin/jobs/{$job->id}", [
                'title' => 'New Title',
                'is_active' => false,
            ]);

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.title', 'New Title')
            ->assertJsonPath('data.is_active', false);
    }

    public function test_admin_can_delete_job(): void
    {
        $job = JobListing::create([
            'title' => 'To Delete',
            'company' => 'PT Test',
            'location' => 'Jakarta',
            'track' => 'Web & Aplikasi Digital',
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/admin/jobs/{$job->id}");

        $response->assertOk()
            ->assertJson(['success' => true]);
        $this->assertDatabaseMissing('jobs_listing', ['id' => $job->id]);
    }

    public function test_non_admin_cannot_crud_jobs(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/admin/jobs')
            ->assertStatus(403);

        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/admin/jobs', ['title' => 'x'])
            ->assertStatus(403);
    }

    // --- Quota ---

    public function test_admin_can_update_user_quota(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/users/{$this->user->id}/quota", [
                'ai_quota' => 100,
            ]);

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.ai_quota', 100);

        $this->assertDatabaseHas('users', [
            'id' => $this->user->id,
            'ai_quota' => 100,
        ]);
    }

    public function test_non_admin_cannot_update_quota(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->patchJson("/api/admin/users/{$this->user->id}/quota", [
                'ai_quota' => 999,
            ])
            ->assertStatus(403);
    }

    public function test_quota_validation_rejects_negative(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/users/{$this->user->id}/quota", [
                'ai_quota' => -5,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['ai_quota']);
    }

    // --- Export CSV ---

    public function test_admin_can_export_users_csv(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->get('/api/admin/export/users');

        $response->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');
    }

    public function test_admin_can_export_stats_csv(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->get('/api/admin/export/stats');

        $response->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');
    }

    public function test_non_admin_cannot_export(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->get('/api/admin/export/users')
            ->assertStatus(403);
    }

    // --- Activity Logs filter ---

    public function test_activity_logs_filter_by_date(): void
    {
        ActivityLog::create([
            'user_id' => $this->user->id,
            'action' => 'approval.approved',
            'meta' => [],
            'created_at' => '2026-12-20 10:00:00',
        ]);
        ActivityLog::create([
            'user_id' => $this->user->id,
            'action' => 'run.started',
            'meta' => [],
            'created_at' => '2026-12-22 10:00:00',
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/activity-logs?date_from=2026-12-21&date_to=2026-12-22');

        $response->assertOk()
            ->assertJson(['success' => true]);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_activity_logs_filter_by_tool_name(): void
    {
        ActivityLog::create([
            'user_id' => $this->user->id,
            'action' => 'tool.CariLowongan',
            'meta' => [],
        ]);
        ActivityLog::create([
            'user_id' => $this->user->id,
            'action' => 'approval.approved',
            'meta' => [],
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/activity-logs?tool_name=CariLowongan');

        $response->assertOk()
            ->assertJson(['success' => true]);
        $this->assertCount(1, $response->json('data'));
    }
}
