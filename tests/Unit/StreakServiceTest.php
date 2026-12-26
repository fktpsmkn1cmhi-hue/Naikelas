<?php

namespace Tests\Unit;

use App\Models\Streak;
use App\Models\User;
use App\Services\StreakService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Date;
use Tests\TestCase;

class StreakServiceTest extends TestCase
{
    use RefreshDatabase;

    private StreakService $service;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new StreakService;
        $this->user = User::create([
            'name' => 'Test',
            'email' => 'streak@test.test',
            'password' => 'password',
        ]);
    }

    public function test_first_activity_creates_streak(): void
    {
        $streak = $this->service->recordActivity($this->user);

        $this->assertSame(1, $streak->current_streak);
        $this->assertSame(1, $streak->longest_streak);
        $this->assertSame(1, $streak->total_activity_days);
        $this->assertSame(now()->toDateString(), $streak->last_activity_date->toDateString());
    }

    public function test_same_day_activity_no_duplicate(): void
    {
        $this->service->recordActivity($this->user);
        $streak = $this->service->recordActivity($this->user);

        $this->assertSame(1, $streak->current_streak);
        $this->assertSame(1, $streak->total_activity_days);
    }

    public function test_consecutive_day_increases_streak(): void
    {
        Date::setTestNow('2026-12-23');
        $this->service->recordActivity($this->user);

        Date::setTestNow('2026-12-24');
        $this->service->recordActivity($this->user);

        Date::setTestNow('2026-12-25');
        $streak = $this->service->recordActivity($this->user);

        $this->assertSame(3, $streak->current_streak);
        $this->assertSame(3, $streak->longest_streak);
        $this->assertSame(3, $streak->total_activity_days);
    }

    public function test_gap_day_resets_streak(): void
    {
        Date::setTestNow('2026-12-20');
        $this->service->recordActivity($this->user);

        Date::setTestNow('2026-12-21');
        $this->service->recordActivity($this->user);

        // Skip Dec 22
        Date::setTestNow('2026-12-23');
        $streak = $this->service->recordActivity($this->user);

        $this->assertSame(1, $streak->current_streak);
        $this->assertSame(3, $streak->total_activity_days);
    }

    public function test_longest_streak_is_tracked(): void
    {
        Date::setTestNow('2026-12-20');
        $this->service->recordActivity($this->user);

        Date::setTestNow('2026-12-21');
        $this->service->recordActivity($this->user);

        Date::setTestNow('2026-12-22');
        $this->service->recordActivity($this->user);

        // Gap — streak resets
        Date::setTestNow('2026-12-24');
        $this->service->recordActivity($this->user);

        Date::setTestNow('2026-12-25');
        $streak = $this->service->recordActivity($this->user);

        $this->assertSame(2, $streak->current_streak);
        $this->assertSame(3, $streak->longest_streak);
    }

    public function test_total_days_always_increments(): void
    {
        Date::setTestNow('2026-12-20');
        $this->service->recordActivity($this->user);
        // Same day — no increment
        $this->service->recordActivity($this->user);

        Date::setTestNow('2026-12-25');
        $streak = $this->service->recordActivity($this->user);

        $this->assertSame(2, $streak->total_activity_days);
    }
}
