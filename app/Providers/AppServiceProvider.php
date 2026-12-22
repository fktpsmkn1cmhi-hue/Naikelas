<?php

declare(strict_types=1);

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureRateLimiters();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Rate limiter per-user untuk endpoint agen AI agar aman dipakai banyak peserta bersamaan.
     */
    protected function configureRateLimiters(): void
    {
        RateLimiter::for('sdm-agent', function (Request $request): Limit {
            $key = $request->user()?->id
                ? 'sdm-agent:user:'.$request->user()->id
                : 'sdm-agent:ip:'.$request->ip();

            return Limit::perMinute(15)
                ->by($key)
                ->response(function () {
                    return response()->json([
                        'ok' => false,
                        'error' => 'Terlalu banyak permintaan ke agen Koko. Tunggu 1 menit lalu coba lagi.',
                    ], 429);
                });
        });
    }
}
