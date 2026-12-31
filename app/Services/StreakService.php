<?php

namespace App\Services;

use App\Models\Streak;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class StreakService
{
    public function recordActivity(User $user): Streak
    {
        return DB::transaction(function () use ($user) {
            Streak::firstOrCreate(
                ['user_id' => $user->id],
                ['current_streak' => 0, 'longest_streak' => 0, 'total_activity_days' => 0],
            );

            $streak = Streak::where('user_id', $user->id)->lockForUpdate()->first();

            $today = now()->toDateString();
            $lastDate = $streak->last_activity_date?->toDateString();

            if ($lastDate === $today) {
                return $streak;
            }

            $yesterday = now()->subDay()->toDateString();

            if ($lastDate === $yesterday) {
                $streak->current_streak += 1;
            } else {
                $streak->current_streak = 1;
            }

            if ($streak->current_streak > $streak->longest_streak) {
                $streak->longest_streak = $streak->current_streak;
            }

            $streak->last_activity_date = $today;
            $streak->total_activity_days += 1;
            $streak->save();

            return $streak;
        });
    }

    public function getStreak(User $user): array
    {
        $streak = Streak::firstOrCreate(
            ['user_id' => $user->id],
            ['current_streak' => 0, 'longest_streak' => 0, 'total_activity_days' => 0],
        );

        $isActiveToday = $streak->last_activity_date?->toDateString() === now()->toDateString();

        return [
            'current_streak' => $streak->current_streak,
            'longest_streak' => $streak->longest_streak,
            'last_activity_date' => $streak->last_activity_date?->toDateString(),
            'total_activity_days' => $streak->total_activity_days,
            'is_active_today' => $isActiveToday,
        ];
    }

    public static function motivationMessage(int $days): string
    {
        return match (true) {
            $days === 0 => 'Mulai belajar hari ini!',
            $days <= 2 => 'Awal yang bagus! Lanjutkan!',
            $days <= 6 => "\u{1F525} {$days} hari berturut-turut! Terus semangat!",
            $days <= 13 => "\u{26A1} {$days} hari! Kamu luar biasa!",
            default => "\u{1F3C6} {$days} hari! Konsistensi adalah kunci sukses!",
        };
    }
}
