<?php

namespace Tests\Unit;

use App\Services\Agent\Tools\SusunRoadmap;
use PHPUnit\Framework\TestCase;

class SusunRoadmapTest extends TestCase
{
    private SusunRoadmap $tool;

    protected function setUp(): void
    {
        parent::setUp();
        $this->tool = new SusunRoadmap;
    }

    private function baseAnswers(array $overrides = []): array
    {
        return array_merge([
            'background' => 'Siswa SMK',
            'major' => 'RPL',
            'interest' => 'Web & Aplikasi Digital',
            'skills' => ['Dasar HTML & CSS'],
            'careerGoal' => 'Junior Web Developer',
            'weeklyHours' => '6–10 jam / minggu (Seimbang)',
        ], $overrides);
    }

    public function test_generates_five_levels(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        $this->assertCount(5, $result['levels']);
    }

    public function test_first_level_is_in_progress(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        $this->assertSame('in_progress', $result['levels'][0]['status']);
    }

    public function test_other_levels_are_locked(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        for ($i = 1; $i < 5; $i++) {
            $this->assertSame('locked', $result['levels'][$i]['status'], "Level {$result['levels'][$i]['level']} should be locked");
        }
    }

    public function test_total_weeks_matches_sum_of_levels(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        $sum = array_sum(array_column($result['levels'], 'weeks'));
        $this->assertSame($sum, $result['totalWeeks']);
    }

    public function test_default_web_track_total_weeks(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        $this->assertSame(10, $result['totalWeeks']);
    }

    public function test_fast_track_reduces_weeks(): void
    {
        $result = $this->tool->generate($this->baseAnswers([
            'weeklyHours' => '11–15 jam / minggu (Fokus)',
        ]));

        $this->assertLessThan(10, $result['totalWeeks']);
    }

    public function test_revision_note_cepat_reduces_further(): void
    {
        $normal = $this->tool->generate($this->baseAnswers());
        $faster = $this->tool->generate($this->baseAnswers(), 'mau lebih cepat');

        $this->assertLessThan($normal['totalWeeks'], $faster['totalWeeks']);
    }

    public function test_revision_note_santai_increases_weeks(): void
    {
        $normal = $this->tool->generate($this->baseAnswers());
        $lighter = $this->tool->generate($this->baseAnswers(), 'santai saja');

        $this->assertGreaterThan($normal['totalWeeks'], $lighter['totalWeeks']);
    }

    public function test_revision_note_appended_to_first_level(): void
    {
        $result = $this->tool->generate($this->baseAnswers(), 'fokus HTML dulu');

        $this->assertStringContains('fokus HTML dulu', $result['levels'][0]['description']);
    }

    public function test_version_is_set(): void
    {
        $result = $this->tool->generate($this->baseAnswers(), '', 3);

        $this->assertSame(3, $result['version']);
    }

    public function test_approved_defaults_to_false(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        $this->assertFalse($result['approved']);
    }

    public function test_all_four_tracks_produce_valid_roadmaps(): void
    {
        $tracks = [
            'Web & Aplikasi Digital',
            'Administrasi Kantor & Data',
            'Desain Grafis & Konten Sosial Media',
            'Customer Service & Operasional Bisnis',
        ];

        foreach ($tracks as $track) {
            $result = $this->tool->generate($this->baseAnswers(['interest' => $track]));

            $this->assertCount(5, $result['levels'], "Track '{$track}' should have 5 levels");
            $this->assertSame($track, $result['trackName']);
            $this->assertGreaterThan(0, $result['totalWeeks']);
            $this->assertArrayHasKey('targetJobMatch', $result);
        }
    }

    public function test_summary_mentions_career_goal(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        $this->assertStringContains('Junior Web Developer', $result['summary']);
    }

    public function test_summary_with_revision_note_mentions_version(): void
    {
        $result = $this->tool->generate($this->baseAnswers(), 'cepat ya', 2);

        $this->assertStringContains('v2', $result['summary']);
    }

    public function test_weekly_target_sessions_matches_hours(): void
    {
        $result = $this->tool->generate($this->baseAnswers([
            'weeklyHours' => '6–10 jam / minggu (Seimbang)',
        ]));

        $this->assertSame(3, $result['weeklyTargetSessions']);
    }

    public function test_each_level_has_three_target_skills(): void
    {
        $result = $this->tool->generate($this->baseAnswers());

        foreach ($result['levels'] as $level) {
            $this->assertCount(3, $level['targetSkills'], "Level {$level['level']} should have 3 target skills");
        }
    }

    public function test_minimum_weeks_is_one(): void
    {
        $result = $this->tool->generate($this->baseAnswers([
            'weeklyHours' => '11–15 jam / minggu (Fokus)',
        ]), 'sangat cepat dan singkat');

        foreach ($result['levels'] as $level) {
            $this->assertGreaterThanOrEqual(1, $level['weeks'], "Level {$level['level']} weeks must be >= 1");
        }
    }

    private static function assertStringContains(string $needle, string $haystack): void
    {
        static::assertThat($haystack, static::stringContains($needle));
    }
}
