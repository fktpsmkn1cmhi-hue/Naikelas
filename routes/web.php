<?php

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;

/**
 * Helper menyajikan aplikasi SPA React + Vite (SDM Roadmap) dari public/app/index.html.
 */
$serveSpa = function () {
    $spaEntry = public_path('app/index.html');

    if (! File::exists($spaEntry)) {
        return response(
            '<h1>Front-end SDM Roadmap belum di-build</h1><p>Jalankan <code>cd frontend &amp;&amp; npm run build</code> lalu muat ulang halaman ini.</p>',
            503
        )->header('Content-Type', 'text/html; charset=utf-8');
    }

    return response(File::get($spaEntry), 200)
        ->header('Content-Type', 'text/html; charset=utf-8');
};

// Timpa rute GET login & register bawaan agar masuk ke SPA SDM Roadmap
Route::get('/', $serveSpa)->name('home');
Route::get('/login', $serveSpa)->name('login');
Route::get('/register', $serveSpa)->name('register');

// Catch-all untuk seluruh rute React Router lainnya (kecuali /api/*, /up, dan /app/*)
Route::get('/{any}', $serveSpa)
    ->where('any', '^(?!api(?:/|$)|up(?:/|$)|app(?:/|$)).*$');
