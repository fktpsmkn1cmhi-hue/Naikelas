<?php

namespace Tests\Feature\Api;

use App\Models\JobListing;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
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
        $this->seedJobs();
    }

    private function seedJobs(): void
    {
        JobListing::factory()->track('Web & Aplikasi Digital')->create(['location' => 'Jakarta']);
        JobListing::factory()->track('Web & Aplikasi Digital')->create(['location' => 'Bandung']);
        JobListing::factory()->track('Administrasi Kantor & Data')->create(['location' => 'Semarang']);
        JobListing::factory()->track('Customer Service & Operasional Bisnis')->create(['location' => 'Jakarta']);
        JobListing::factory()->track('Desain Grafis & Konten Sosial Media')->create(['location' => 'Surabaya']);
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
        $this->assertSame('database', $response->json('data.source'));
    }

    public function test_jobs_items_come_from_database_with_match_score(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs');

        $first = $response->json('data.items.0');

        $this->assertArrayHasKey('matchScore', $first);
        $this->assertArrayHasKey('applyUrl', $first);
        $this->assertArrayHasKey('skills', $first);
        $this->assertIsInt($first['matchScore']);
    }

    public function test_jobs_filtered_by_target_role(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs?targetRole=Staff+Administrasi+Kantor');

        $response->assertOk()
            ->assertJson(['success' => true]);

        $this->assertNotEmpty($response->json('data.items'));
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

        $this->assertNotEmpty($response->json('data.items'));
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

        $this->assertNotEmpty($response->json('data.items'));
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

    public function test_inactive_jobs_are_excluded(): void
    {
        JobListing::factory()->inactive()->track('Web & Aplikasi Digital')->create([
            'title' => 'Lowongan Nonaktif',
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs?limit=50');

        $titles = array_column($response->json('data.items'), 'title');
        $this->assertNotContains('Lowongan Nonaktif', $titles);
    }

    public function test_ai_recommendations_returns_empty_when_gemini_not_configured(): void
    {
        config(['services.gemini.api_key' => '']);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs/ai-recommendations');

        $response->assertOk()
            ->assertJson(['success' => true, 'data' => []]);
    }

    public function test_ai_recommendations_parses_gemini_response(): void
    {
        config(['services.gemini.api_key' => 'test-key']);
        config(['services.gemini_chat.model' => 'gemini-4-hydrogen']);

        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => [
                        'parts' => [[
                            'text' => json_encode([
                                'recommendations' => [
                                    [
                                        'position' => 'Junior Frontend Developer',
                                        'company' => 'Tokopedia',
                                        'description' => 'Membangun antarmuka web.',
                                        'skills' => ['HTML', 'CSS', 'JavaScript'],
                                    ],
                                    [
                                        'position' => 'Data Entry Staff',
                                        'company' => 'Gojek',
                                        'description' => 'Input data operasional.',
                                        'skills' => ['Excel'],
                                    ],
                                ],
                            ]),
                        ]],
                    ],
                ]],
            ], 200),
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/jobs/ai-recommendations');

        $response->assertOk()
            ->assertJson(['success' => true]);

        $data = $response->json('data');
        $this->assertCount(2, $data);
        $this->assertSame('Junior Frontend Developer', $data[0]['position']);
        $this->assertArrayHasKey('searchLinks', $data[0]);
        $this->assertArrayHasKey('jobstreet', $data[0]['searchLinks']);
        $this->assertArrayHasKey('glints', $data[0]['searchLinks']);
    }
}
