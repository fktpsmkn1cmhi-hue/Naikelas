<?php

use App\Http\Controllers\Auth\AuthSessionController;
use App\Http\Controllers\Auth\GoogleAuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Sajikan aplikasi Naikelas langsung melalui Blade + Laravel Vite
Route::view('/', 'sdm')->name('home');
Route::view('/login', 'sdm')->name('login');
Route::view('/register', 'sdm')->name('register');

// Autentikasi Google (Socialite) dan sesi untuk frontend React.
// letakkan DI ATAS route tangkap-semua di bawah, kalau tidak /auth/* akan ditelan React.
Route::get('/auth/google', [GoogleAuthController::class, 'redirect']);
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback']);

Route::post('/auth/login', [AuthSessionController::class, 'login']);
Route::post('/auth/register', [AuthSessionController::class, 'register']);

// Dibaca React untuk tahu siapa yang sedang login
Route::get('/auth/me', fn (Request $request) => response()->json([
    'user' => $request->user()?->only(['id', 'name', 'email', 'avatar', 'role']),
]));

Route::get('/auth/csrf', fn () => response()->json(['token' => csrf_token()]));

Route::post('/auth/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return response()->json(['ok' => true]);
});

// Catch-all untuk seluruh rute SPA React Router (kecuali /api/* dan /up)
Route::view('/{any}', 'sdm')
    ->where('any', '^(?!api(?:/|$)|up(?:/|$)).*$');
