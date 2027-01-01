<?php

namespace App\Services\Agent\Tools;

use App\Models\JobListing;
use Illuminate\Support\Str;

class CariLowongan
{
    private const TRACK_MAP = [
        'Junior Front-End Web Developer' => 'Web & Aplikasi Digital',
        'Junior Web Developer' => 'Web & Aplikasi Digital',
        'Junior Front-End Developer' => 'Web & Aplikasi Digital',
        'Staff Administrasi & Data Entry' => 'Administrasi Kantor & Data',
        'Staff Administrasi Kantor' => 'Administrasi Kantor & Data',
        'Staff Administrasi & Excel' => 'Administrasi Kantor & Data',
        'Junior Social Media & Visual Designer' => 'Desain Grafis & Konten Sosial Media',
        'Desainer Konten Media Sosial' => 'Desain Grafis & Konten Sosial Media',
        'Customer Support & Admin Operasional' => 'Customer Service & Operasional Bisnis',
        'Customer Support & Operasional' => 'Customer Service & Operasional Bisnis',
    ];

    /**
     * Cari lowongan dari database (tabel jobs_listing) sesuai track targetRole.
     *
     * @param  list<string>  $userSkills  skill user (opsional) untuk menghitung matchScore nyata
     * @return array{items: list<array<string, mixed>>, source: string}
     */
    public function search(string $targetRole, int $limit = 5, array $userSkills = []): array
    {
        $limit = max(1, min(10, $limit));

        $category = self::TRACK_MAP[$targetRole] ?? $this->guessCategory($targetRole);

        $filtered = JobListing::query()->active()->byTrack($category)->get();

        if ($filtered->isEmpty()) {
            $filtered = JobListing::query()->active()->get();
        }

        $userTokens = $this->tokenize($userSkills);

        $items = $filtered
            ->map(fn (JobListing $job): array => $this->present($job, $userTokens))
            ->sortByDesc('matchScore')
            ->values()
            ->all();

        return [
            'items' => array_slice($items, 0, $limit),
            'source' => 'database',
        ];
    }

    /**
     * @param  list<string>  $userTokens
     * @return array<string, mixed>
     */
    private function present(JobListing $job, array $userTokens): array
    {
        $skills = array_values(array_filter(array_map(
            fn ($skill): string => trim((string) $skill),
            (array) ($job->required_skills ?? []),
        )));

        return [
            'id' => 'job-'.$job->id,
            'vendorId' => 'vnd-'.Str::slug((string) $job->company),
            'title' => $job->title,
            'vendor' => $job->company,
            'category' => $job->track,
            'location' => $job->location,
            'type' => $job->type,
            'salary' => $job->salary,
            'applyUrl' => $job->apply_url,
            'coverImageUrl' => $job->cover_image_url,
            'description' => $job->description,
            'skills' => $skills,
            'matchScore' => $this->matchScore($userTokens, $skills),
        ];
    }

    /**
     * Hitung matchScore (0-100). Jika ada skill user, gunakan irisan token (Jaccard);
     * jika tidak, gunakan baseline relevansi dari kekayaan skill yang dibutuhkan.
     *
     * @param  list<string>  $userTokens
     * @param  list<string>  $jobSkills
     */
    private function matchScore(array $userTokens, array $jobSkills): int
    {
        $jobTokens = $this->tokenize($jobSkills);

        if ($userTokens !== [] && $jobTokens !== []) {
            $intersection = array_intersect($userTokens, $jobTokens);
            $union = array_unique(array_merge($userTokens, $jobTokens));

            return (int) round(count($union) > 0 ? (count($intersection) / count($union)) * 100 : 0);
        }

        // Tanpa konteks skill user: baseline deterministik dari jumlah skill lowongan.
        return min(96, 72 + (count($jobSkills) * 4));
    }

    /**
     * @param  list<string>  $skills
     * @return list<string>
     */
    private function tokenize(array $skills): array
    {
        $tokens = [];

        foreach ($skills as $skill) {
            $normalized = preg_replace('/[^a-z0-9]+/', ' ', mb_strtolower((string) $skill));
            foreach (preg_split('/\s+/', trim((string) $normalized)) ?: [] as $token) {
                if (mb_strlen($token) >= 3) {
                    $tokens[$token] = true;
                }
            }
        }

        return array_keys($tokens);
    }

    private function guessCategory(string $targetRole): string
    {
        $lower = mb_strtolower($targetRole);

        if (str_contains($lower, 'admin') || str_contains($lower, 'data') || str_contains($lower, 'excel')) {
            return 'Administrasi Kantor & Data';
        }
        if (str_contains($lower, 'desain') || str_contains($lower, 'design') || str_contains($lower, 'konten')) {
            return 'Desain Grafis & Konten Sosial Media';
        }
        if (str_contains($lower, 'customer') || str_contains($lower, 'cs') || str_contains($lower, 'operasional')) {
            return 'Customer Service & Operasional Bisnis';
        }

        return 'Web & Aplikasi Digital';
    }
}
