<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (Throwable $e) {
            Log::warning('Login Google gagal: '.$e->getMessage());

            return redirect('/login?error=google');
        }

        $email = $googleUser->getEmail();
        // Socialite 5 memetakan ke "verified_email", versi lama memakai "email_verified".
        $emailVerified = (bool) ($googleUser->user['verified_email'] ?? $googleUser->user['email_verified'] ?? false);

        // Hanya terima email yang sudah diverifikasi Google
        if (! $email || ! $emailVerified) {
            return redirect('/login?error=google_email');
        }

        $user = User::where('google_id', $googleUser->getId())->first()
            ?? User::where('email', $email)->first();

        if ($user) {
            $user->forceFill([
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        } else {
            $user = User::forceCreate([
                'name' => $googleUser->getName() ?: Str::before($email, '@'),
                'email' => $email,
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'email_verified_at' => now(),
                'password' => null,
            ]);
        }

        Auth::login($user, true);
        request()->session()->regenerate();

        return redirect($user->isAdmin() ? '/admin' : '/dashboard');
    }
}
