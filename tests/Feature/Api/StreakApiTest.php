<?php

namespace Tests\Feature\Api;

use App\Models\Roadmap;
use App\Models\RoadmapLevel;
use App\Models\Streak;
use App\Models\Survey;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StreakApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();

        $this->user = User::create([
            'name' => 'Streak User',
            'email' => 'streak@test.test',
            'password' => 'password',
            'role' => 'user',
        ]);
    }

    public function test_user_can_view_streak(): void
    {
        Streak::create([
            'user_id' => $this->user->id,
            'current_streak' => 5,
            'longest_streak' => 12,
            'last_activity_date' => now()->toDateString(),
            'total_activity_days' => 20,
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/streak');

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'current_streak' => 5,
                    'longest_streak' => 12,
                    'total_activity_days' => 20,
                    'is_active_today' => true,
                ],
            ]);

        $this->assertStringContainsString('5 hari', $response->json('data.message'));
    }

    public function test_new_user_gets_zero_streak(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/streak');

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'current_streak' => 0,
                    'longest_streak' => 0,
                    'total_activity_days' => 0,
                    'is_active_today' => false,
                    'message' => 'Mulai belajar hari ini!',
                ],
            ]);
    }

    public function test_completing_level_records_streak(): void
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

        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/progress/complete-level', [
                'roadmap_level_id' => $level->id,
                'score' => 90,
            ])
            ->assertOk();

        $streak = Streak::where('user_id', $this->user->id)->first();
        $this->assertNotNull($streak);
        $this->assertSame(1, $streak->current_streak);
        $this->assertSame(now()->toDateString(), $streak->last_activity_date->toDateString());
    }

    public function test_submitting_survey_records_streak(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/surveys', [
                'answers' => [
                    'background' => 'Siswa SMK',
                    'major' => 'RPL',
                    'interest' => 'Web & Aplikasi Digital',
                    'skills' => ['Dasar HTML & CSS'],
                    'careerGoal' => 'Junior Web Developer',
                    'weeklyHours' => '6–10 jam / minggu (Seimbang)',
                ],
            ])
            ->assertStatus(201);

        $streak = Streak::where('user_id', $this->user->id)->first();
        $this->assertNotNull($streak);
        $this->assertSame(1, $streak->current_streak);
    }

    public function test_guest_cannot_view_streak(): void
    {
        $this->getJson('/api/streak')->assertUnauthorized();
    }
}
