<?php

namespace Tests\Feature\Api;

use App\Models\JobListing;
use App\Models\Roadmap;
use App\Models\RoadmapLevel;
use App\Models\Survey;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserProgressApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();

        $this->user = User::create([
            'name' => 'Rina Test',
            'email' => 'rina@test.test',
            'password' => 'password',
            'role' => 'user',
        ]);
    }

    // --- Profile ---

    public function test_user_can_view_profile(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/profile');

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $this->user->id,
                    'name' => 'Rina Test',
                    'email' => 'rina@test.test',
                ],
            ]);
    }

    public function test_user_can_update_profile(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->putJson('/api/profile', [
                'name' => 'Rina Anggraeni',
                'bio' => 'Siswa SMK jurusan RPL',
                'phone' => '081234567890',
                'education_level' => 'SMK',
                'graduation_year' => 2026,
            ]);

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'name' => 'Rina Anggraeni',
                    'bio' => 'Siswa SMK jurusan RPL',
                    'phone' => '081234567890',
                    'education_level' => 'SMK',
                    'graduation_year' => 2026,
                ],
            ]);

        $this->assertDatabaseHas('users', [
            'id' => $this->user->id,
            'name' => 'Rina Anggraeni',
            'bio' => 'Siswa SMK jurusan RPL',
        ]);
    }

    public function test_update_profile_validates_input(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->putJson('/api/profile', [
                'name' => '',
                'education_level' => 'PhD',
                'graduation_year' => 1900,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'education_level', 'graduation_year']);
    }

    // --- Progress ---

    public function test_user_can_view_progress_without_roadmap(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/progress');

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'has_survey' => false,
                    'has_roadmap' => false,
                    'roadmap' => null,
                ],
            ]);
    }

    public function test_user_can_view_progress_with_survey_no_roadmap(): void
    {
        Survey::create([
            'user_id' => $this->user->id,
            'answers' => ['interest' => 'Web & Aplikasi Digital'],
            'completed_at' => now(),
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/progress');

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'has_survey' => true,
                    'has_roadmap' => false,
                    'roadmap' => null,
                ],
            ]);
    }

    public function test_user_can_view_progress_with_roadmap(): void
    {
        $survey = Survey::create([
            'user_id' => $this->user->id,
            'answers' => ['interest' => 'Web & Aplikasi Digital'],
            'completed_at' => now(),
        ]);

        $roadmap = Roadmap::create([
            'user_id' => $this->user->id,
            'survey_id' => $survey->id,
            'version' => 1,
            'track_name' => 'Web & Aplikasi Digital',
            'career_goal' => 'Junior Web Developer',
            'weekly_hours' => '6–10 jam / minggu',
            'weekly_target_sessions' => 3,
            'total_weeks' => 20,
            'approved' => true,
            'summary' => 'Test roadmap',
            'target_job_match' => ['matchPercent' => 50, 'missingSkills' => []],
        ]);

        RoadmapLevel::create([
            'roadmap_id' => $roadmap->id,
            'level' => 1,
            'title' => 'HTML & CSS Basics',
            'target_skills' => ['HTML5', 'CSS3'],
            'weeks' => 4,
            'status' => 'completed',
            'description' => 'Level 1',
            'koko_reason' => 'Mulai dari dasar.',
            'is_completed' => true,
            'completed_at' => now()->subDays(5),
            'score' => 85,
        ]);

        RoadmapLevel::create([
            'roadmap_id' => $roadmap->id,
            'level' => 2,
            'title' => 'JavaScript Fundamentals',
            'target_skills' => ['JavaScript ES6'],
            'weeks' => 4,
            'status' => 'active',
            'description' => 'Level 2',
            'koko_reason' => 'Lanjut ke JS.',
            'is_completed' => false,
        ]);

        RoadmapLevel::create([
            'roadmap_id' => $roadmap->id,
            'level' => 3,
            'title' => 'React.js',
            'target_skills' => ['React'],
            'weeks' => 4,
            'status' => 'locked',
            'description' => 'Level 3',
            'koko_reason' => 'Framework modern.',
            'is_completed' => false,
        ]);

        JobListing::create([
            'title' => 'Junior Frontend',
            'company' => 'PT Test',
            'location' => 'Jakarta',
            'track' => 'Web & Aplikasi Digital',
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/progress');

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'has_survey' => true,
                    'has_roadmap' => true,
                ],
            ]);

        $data = $response->json('data');
        $this->assertSame(3, $data['roadmap']['total_levels']);
        $this->assertSame(1, $data['roadmap']['completed_levels']);
        $this->assertSame(2, $data['roadmap']['current_level']);
        $this->assertSame(33, $data['roadmap']['progress_percentage']);
        $this->assertCount(3, $data['roadmap']['levels']);
        $this->assertTrue($data['roadmap']['levels'][0]['is_completed']);
        $this->assertFalse($data['roadmap']['levels'][1]['is_completed']);
        $this->assertEquals(85.0, $data['stats']['avg_score']);
        $this->assertSame(1, $data['stats']['jobs_matched']);
    }

    // --- Complete Level ---

    public function test_user_can_complete_level(): void
    {
        [$roadmap, $levels] = $this->createRoadmapWithLevels();

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/progress/complete-level', [
                'roadmap_level_id' => $levels[0]->id,
                'score' => 90,
            ]);

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Level berhasil diselesaikan!',
            ]);

        $data = $response->json('data');
        $this->assertTrue($data['level']['is_completed']);
        $this->assertSame(90, $data['level']['score']);
        $this->assertNotNull($data['next_level']);
        $this->assertSame('active', $data['next_level']['status']);
        $this->assertSame(33, $data['progress_percentage']);
    }

    public function test_user_cannot_skip_level(): void
    {
        [$roadmap, $levels] = $this->createRoadmapWithLevels();

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/progress/complete-level', [
                'roadmap_level_id' => $levels[1]->id,
                'score' => 80,
            ]);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'code' => 'LEVEL_SKIPPED',
            ]);
    }

    public function test_user_cannot_complete_other_users_level(): void
    {
        $otherUser = User::create([
            'name' => 'Other',
            'email' => 'other@test.test',
            'password' => 'password',
        ]);

        $survey = Survey::create([
            'user_id' => $otherUser->id,
            'answers' => ['interest' => 'Web & Aplikasi Digital'],
        ]);

        $roadmap = Roadmap::create([
            'user_id' => $otherUser->id,
            'survey_id' => $survey->id,
            'version' => 1,
            'track_name' => 'Web & Aplikasi Digital',
            'career_goal' => 'Junior Web Developer',
            'weekly_hours' => '6–10 jam / minggu',
            'weekly_target_sessions' => 3,
            'total_weeks' => 20,
            'approved' => true,
            'summary' => 'Other roadmap',
            'target_job_match' => ['matchPercent' => 50, 'missingSkills' => []],
        ]);

        $level = RoadmapLevel::create([
            'roadmap_id' => $roadmap->id,
            'level' => 1,
            'title' => 'Level 1',
            'target_skills' => ['HTML5'],
            'weeks' => 4,
            'status' => 'active',
            'description' => 'Level 1',
            'koko_reason' => 'Dasar.',
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/progress/complete-level', [
                'roadmap_level_id' => $level->id,
                'score' => 80,
            ]);

        $response->assertStatus(403)
            ->assertJson(['success' => false]);
    }

    public function test_guest_cannot_access_progress(): void
    {
        $this->getJson('/api/profile')->assertUnauthorized();
        $this->putJson('/api/profile')->assertUnauthorized();
        $this->getJson('/api/progress')->assertUnauthorized();
        $this->postJson('/api/progress/complete-level')->assertUnauthorized();
    }

    private function createRoadmapWithLevels(): array
    {
        $survey = Survey::create([
            'user_id' => $this->user->id,
            'answers' => ['interest' => 'Web & Aplikasi Digital'],
            'completed_at' => now(),
        ]);

        $roadmap = Roadmap::create([
            'user_id' => $this->user->id,
            'survey_id' => $survey->id,
            'version' => 1,
            'track_name' => 'Web & Aplikasi Digital',
            'career_goal' => 'Junior Web Developer',
            'weekly_hours' => '6–10 jam / minggu',
            'weekly_target_sessions' => 3,
            'total_weeks' => 12,
            'approved' => true,
            'summary' => 'Test roadmap',
            'target_job_match' => ['matchPercent' => 50, 'missingSkills' => []],
        ]);

        $levels = [];
        $levels[] = RoadmapLevel::create([
            'roadmap_id' => $roadmap->id,
            'level' => 1,
            'title' => 'HTML & CSS',
            'target_skills' => ['HTML5', 'CSS3'],
            'weeks' => 4,
            'status' => 'active',
            'description' => 'Level 1',
            'koko_reason' => 'Dasar web.',
        ]);
        $levels[] = RoadmapLevel::create([
            'roadmap_id' => $roadmap->id,
            'level' => 2,
            'title' => 'JavaScript',
            'target_skills' => ['JS ES6'],
            'weeks' => 4,
            'status' => 'locked',
            'description' => 'Level 2',
            'koko_reason' => 'Interaktivitas.',
        ]);
        $levels[] = RoadmapLevel::create([
            'roadmap_id' => $roadmap->id,
            'level' => 3,
            'title' => 'React.js',
            'target_skills' => ['React'],
            'weeks' => 4,
            'status' => 'locked',
            'description' => 'Level 3',
            'koko_reason' => 'Framework.',
        ]);

        return [$roadmap, $levels];
    }
}
