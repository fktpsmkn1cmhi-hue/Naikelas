<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JobApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->user = User::factory()->create();
    }

    public function test_guest_cannot_list_jobs(): void
    {
        $this->getJson('/api/jobs')
            ->assertUnauthorized();
    }

    public function test_authenticated_user_can_list_jobs(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs');

        $response->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonStructure(['success', 'data' => ['items', 'source']]);

        $this->assertNotEmpty($response->json('data.items'));
    }

    public function test_jobs_filtered_by_target_role(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs?targetRole=Staff+Administrasi+Kantor');

        $response->assertOk()
            ->assertJson(['success' => true]);

        foreach ($response->json('data.items') as $job) {
            $this->assertSame('Administrasi Kantor & Data', $job['category']);
        }
    }

    public function test_jobs_filtered_by_category(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs?category=Customer+Service+%26+Operasional+Bisnis');

        $response->assertOk()
            ->assertJson(['success' => true]);

        foreach ($response->json('data.items') as $job) {
            $this->assertSame('Customer Service & Operasional Bisnis', $job['category']);
        }
    }

    public function test_jobs_filtered_by_city(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs?city=Bandung');

        $response->assertOk()
            ->assertJson(['success' => true]);

        foreach ($response->json('data.items') as $job) {
            $this->assertStringContainsString('Bandung', $job['location']);
        }
    }

    public function test_jobs_respects_limit(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs?limit=2');

        $response->assertOk()
            ->assertJson(['success' => true]);

        $this->assertLessThanOrEqual(2, count($response->json('data.items')));
    }
}
