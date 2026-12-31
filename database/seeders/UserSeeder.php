<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $adminPassword = env('ADMIN_PASSWORD');
        $userPassword = env('SEED_USER_PASSWORD');

        if (app()->isProduction() && (! $adminPassword || ! $userPassword)) {
            throw new \RuntimeException(
                'ADMIN_PASSWORD dan SEED_USER_PASSWORD harus diatur di .env untuk production. '
                .'Jangan gunakan password default.'
            );
        }

        $admin = User::create([
            'name' => 'Admin SDM',
            'email' => 'admin@sdmroadmap.test',
            'password' => $adminPassword ?: 'admin123',
            'email_verified_at' => now(),
        ]);
        $admin->forceFill(['role' => 'admin'])->save();

        User::create([
            'name' => 'Peserta Demo',
            'email' => 'peserta@sdmroadmap.test',
            'password' => $userPassword ?: 'password',
            'email_verified_at' => now(),
        ]);
    }
}
