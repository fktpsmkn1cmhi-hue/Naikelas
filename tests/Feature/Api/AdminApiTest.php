<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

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

    public function test_admin_can_list_users(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/users');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data', 'current_page']);
    }

    public function test_non_admin_cannot_list_users(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/admin/users');

        $response->assertStatus(403)
            ->assertJson(['success' => false, 'code' => 'FORBIDDEN']);
    }

    public function test_admin_can_search_users(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/users?search=Peserta');

        $response->assertOk()
            ->assertJson(['success' => true]);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_admin_can_update_user_role(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/users/{$this->user->id}", [
                'role' => 'admin',
            ]);

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('data.role', 'admin');

        $this->assertDatabaseHas('users', [
            'id' => $this->user->id,
            'role' => 'admin',
        ]);
    }

    public function test_non_admin_cannot_update_user(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->patchJson("/api/admin/users/{$this->admin->id}", [
                'role' => 'user',
            ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_view_stats(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/stats');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data' => ['totalUsers', 'totalRuns', 'totalApprovals', 'approvalRate']]);
    }

    public function test_non_admin_cannot_view_stats(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/admin/stats');

        $response->assertStatus(403);
    }

    public function test_admin_can_view_activity_logs(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/activity-logs');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data', 'current_page']);
    }

    public function test_non_admin_cannot_view_activity_logs(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/admin/activity-logs');

        $response->assertStatus(403);
    }

    public function test_unauthenticated_cannot_access_admin(): void
    {
        $response = $this->getJson('/api/admin/users');

        $response->assertStatus(401);
    }
}
