<?php

use Illuminate\Support\Facades\Route;

// Sajikan aplikasi SDM Roadmap langsung melalui Blade + Laravel Vite
Route::view('/', 'sdm')->name('home');
Route::view('/login', 'sdm')->name('login');
Route::view('/register', 'sdm')->name('register');

// Catch-all untuk seluruh rute SPA React Router (kecuali /api/* dan /up)
Route::view('/{any}', 'sdm')
    ->where('any', '^(?!api(?:/|$)|up(?:/|$)).*$');
