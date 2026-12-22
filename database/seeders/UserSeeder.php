<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Admin SDM',
            'email' => 'admin@sdmroadmap.test',
            'role' => 'admin',
            'password' => env('SEED_ADMIN_PASSWORD', 'password'),
            'email_verified_at' => now(),
        ]);

        User::create([
            'name' => 'Peserta Demo',
            'email' => 'peserta@sdmroadmap.test',
            'role' => 'user',
            'password' => env('SEED_USER_PASSWORD', 'password'),
            'email_verified_at' => now(),
        ]);
    }
}
