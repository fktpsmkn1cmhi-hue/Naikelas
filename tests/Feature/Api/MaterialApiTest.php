<?php

namespace Tests\Feature\Api;

use App\Models\Roadmap;
use App\Models\RoadmapLevel;
use App\Models\Survey;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MaterialApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Roadmap $roadmap;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->user = User::factory()->create();
        $survey = Survey::create([
            'user_id' => $this->user->id,
            'answers' => ['interest' => 'Web & Aplikasi Digital'],
        ]);
        $this->roadmap = Roadmap::create([
            'user_id' => $this->user->id,
            'survey_id' => $survey->id,
            'version' => 1,
            'track_name' => 'Web & Aplikasi Digital',
            'career_goal' => 'Junior Web Developer',
            'weekly_hours' => '6–10 jam / minggu (Seimbang)',
            'weekly_target_sessions' => 3,
            'total_weeks' => 20,
            'approved' => true,
            'summary' => 'Roadmap test',
            'target_job_match' => ['matchPercent' => 36, 'missingSkills' => []],
        ]);
        RoadmapLevel::create([
            'roadmap_id' => $this->roadmap->id,
            'level' => 1,
            'title' => 'Fondasi Web',
            'target_skills' => ['HTML5 Semantik', 'CSS Layout'],
            'weeks' => 4,
            'status' => 'active',
            'description' => 'Level pertama',
            'koko_reason' => 'Mulai dari dasar HTML & CSS.',
        ]);
        RoadmapLevel::create([
            'roadmap_id' => $this->roadmap->id,
            'level' => 2,
            'title' => 'JavaScript ES6',
            'target_skills' => ['JavaScript ES6', 'DOM Manipulation'],
            'weeks' => 4,
            'status' => 'locked',
            'description' => 'Level kedua',
            'koko_reason' => 'Lanjut ke interaktivitas.',
        ]);
    }

    public function test_guest_cannot_get_materials(): void
    {
        $this->getJson("/api/roadmaps/{$this->roadmap->id}/materials")
            ->assertUnauthorized();
    }

    public function test_owner_can_get_materials(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson("/api/roadmaps/{$this->roadmap->id}/materials");

        $response->assertOk()
            ->assertJson(['success' => true]);

        $data = $response->json('data');
        $this->assertCount(2, $data);
        $this->assertSame('Fondasi Web', $data[0]['levelTitle']);
        $this->assertSame(1, $data[0]['levelNumber']);
        $this->assertArrayHasKey('items', $data[0]);
        $this->assertCount(4, $data[0]['items']);
    }

    public function test_other_user_cannot_get_materials(): void
    {
        $other = User::factory()->create();

        $this->actingAs($other, 'sanctum')
            ->getJson("/api/roadmaps/{$this->roadmap->id}/materials")
            ->assertForbidden()
            ->assertJson(['success' => false]);
    }

    public function test_materials_items_have_expected_types(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson("/api/roadmaps/{$this->roadmap->id}/materials");

        $items = $response->json('data.0.items');
        $types = array_column($items, 'type');
        $this->assertSame(['article', 'video', 'exercise', 'quiz'], $types);
    }

    public function test_materials_contain_koko_reason(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson("/api/roadmaps/{$this->roadmap->id}/materials");

        $this->assertSame('Mulai dari dasar HTML & CSS.', $response->json('data.0.kokoReason'));
    }

    public function test_nonexistent_roadmap_returns_404(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/roadmaps/99999/materials')
            ->assertNotFound();
    }
}
