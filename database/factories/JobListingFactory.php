<?php

namespace Database\Factories;

use App\Models\JobListing;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobListing>
 */
class JobListingFactory extends Factory
{
    protected $model = JobListing::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $track = fake()->randomElement([
            'Web & Aplikasi Digital',
            'Administrasi Kantor & Data',
            'Desain Grafis & Konten Sosial Media',
            'Customer Service & Operasional Bisnis',
        ]);

        return [
            'title' => fake()->jobTitle(),
            'company' => 'PT '.fake()->company(),
            'location' => fake()->randomElement(['Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Remote']),
            'type' => fake()->randomElement(['Penuh waktu', 'Magang', 'Kontrak']),
            'track' => $track,
            'required_skills' => fake()->randomElements(
                ['HTML5 Semantik', 'CSS Layout', 'JavaScript ES6', 'Git', 'Excel / Spreadsheet', 'Figma', 'Komunikasi'],
                3,
            ),
            'salary' => 'Rp 3.000.000 – Rp 5.000.000',
            'cover_image_url' => null,
            'apply_url' => 'https://www.jobstreet.co.id/id/lowongan-jobs',
            'description' => fake()->sentence(12),
            'source' => 'seed',
            'is_active' => true,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => ['is_active' => false]);
    }

    public function track(string $track): static
    {
        return $this->state(fn (array $attributes): array => ['track' => $track]);
    }
}
