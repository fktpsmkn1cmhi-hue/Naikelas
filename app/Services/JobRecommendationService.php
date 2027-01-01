<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\JobListing;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class JobRecommendationService
{
    public function __construct(private GeminiService $gemini) {}

    /**
     * Rekomendasikan lowongan dari database dengan matchScore nyata
     * yang dihitung dari skill user (roadmap + survei) vs required_skills lowongan.
     *
     * @return array{items: list<array<string, mixed>>, source: string, userSkills: list<string>}
     */
    public function recommend(User $user, int $limit = 10, ?string $track = null): array
    {
        $limit = max(1, min(50, $limit));

        $userSkills = $this->collectUserSkills($user);
        $preferredTrack = $this->preferredTrack($user);

        $query = JobListing::query()->active();

        if ($track !== null && trim($track) !== '') {
            $query->byTrack($track);
        }

        $jobs = $query->orderByDesc('created_at')->get();

        $items = $jobs
            ->map(function (JobListing $job) use ($userSkills, $preferredTrack): array {
                $data = $this->present($job);
                $data['matchScore'] = $this->matchScore(
                    $userSkills,
                    $data['skills'],
                    $job->track,
                    $preferredTrack,
                );

                return $data;
            })
            ->sortByDesc('matchScore')
            ->values()
            ->all();

        return [
            'items' => array_slice($items, 0, $limit),
            'source' => 'database',
            'userSkills' => array_values($userSkills),
        ];
    }

    /**
     * Minta Gemini merekomendasikan lowongan entry-level di Indonesia
     * berdasarkan skill user, lengkap dengan link pencarian ke platform lokal.
     *
     * @param  list<string>  $userSkills
     * @return list<array<string, mixed>>
     */
    public function generateAiRecommendations(User $user, array $userSkills): array
    {
        if (! $this->gemini->isConfigured()) {
            return [];
        }

        $skills = array_values(array_filter(array_map('trim', $userSkills)));
        $skillList = $skills === [] ? 'belum ada skill spesifik (pemula dari nol)' : implode(', ', $skills);

        $prompt = <<<PROMPT
        Berdasarkan skills berikut: {$skillList}.
        Rekomendasikan tepat 5 lowongan kerja entry-level yang realistis di Indonesia.
        Untuk setiap lowongan berikan: judul posisi (position), contoh perusahaan yang biasa membuka posisi ini (company),
        deskripsi singkat satu-dua kalimat (description), dan daftar skills yang cocok (skills, maksimal 5).
        Fokus pada posisi untuk lulusan SMK/fresh graduate. Jawab dalam Bahasa Indonesia.
        PROMPT;

        try {
            $response = $this->gemini->generate($prompt, [
                'model' => (string) config('services.gemini_chat.model', 'gemini-4-hydrogen'),
                'responseMimeType' => 'application/json',
                'responseSchema' => [
                    'type' => 'object',
                    'properties' => [
                        'recommendations' => [
                            'type' => 'array',
                            'items' => [
                                'type' => 'object',
                                'properties' => [
                                    'position' => ['type' => 'string'],
                                    'company' => ['type' => 'string'],
                                    'description' => ['type' => 'string'],
                                    'skills' => [
                                        'type' => 'array',
                                        'items' => ['type' => 'string'],
                                    ],
                                ],
                                'required' => ['position', 'description'],
                            ],
                        ],
                    ],
                    'required' => ['recommendations'],
                ],
                'generationConfig' => [
                    'temperature' => 0.4,
                    'maxOutputTokens' => 2048,
                ],
                'maxRetries' => 1,
            ]);
        } catch (\Throwable $e) {
            Log::warning('Rekomendasi lowongan AI gagal', ['message' => $e->getMessage()]);

            return [];
        }

        $parsed = json_decode($this->gemini->extractText($response), true);

        if (! is_array($parsed)) {
            return [];
        }

        $rows = $parsed['recommendations'] ?? $parsed;

        if (! is_array($rows)) {
            return [];
        }

        $result = [];

        foreach (array_values($rows) as $index => $row) {
            if (! is_array($row)) {
                continue;
            }

            $position = trim((string) ($row['position'] ?? ''));

            if ($position === '') {
                continue;
            }

            $skills = [];
            if (isset($row['skills']) && is_array($row['skills'])) {
                $skills = array_values(array_filter(array_map(
                    fn ($skill): string => trim((string) $skill),
                    $row['skills'],
                )));
            }

            $result[] = [
                'id' => 'ai-'.($index + 1),
                'position' => $position,
                'company' => trim((string) ($row['company'] ?? 'Berbagai perusahaan')),
                'description' => trim((string) ($row['description'] ?? '')),
                'skills' => $skills,
                'searchLinks' => $this->buildSearchLinks($position),
                'source' => 'ai',
            ];
        }

        return $result;
    }

    /**
     * Kumpulkan skill user dari level roadmap (target_skills) + jawaban survei.
     *
     * @return list<string>
     */
    public function collectUserSkills(User $user): array
    {
        $skills = [];

        $roadmaps = $user->roadmaps()->with('levels')->get();

        foreach ($roadmaps as $roadmap) {
            foreach ($roadmap->levels as $level) {
                foreach ((array) $level->target_skills as $skill) {
                    if (is_string($skill) && trim($skill) !== '') {
                        $skills[] = trim($skill);
                    }
                }
            }
        }

        $survey = $user->surveys()->latest()->first();
        $surveySkills = $survey?->answers['skills'] ?? [];

        foreach ((array) $surveySkills as $skill) {
            if (is_string($skill) && trim($skill) !== '') {
                $skills[] = trim($skill);
            }
        }

        // Deduplikasi tanpa memperhatikan huruf besar/kecil.
        $seen = [];
        $unique = [];

        foreach ($skills as $skill) {
            $key = mb_strtolower($skill);
            if (! isset($seen[$key])) {
                $seen[$key] = true;
                $unique[] = $skill;
            }
        }

        return $unique;
    }

    /**
     * Susun link pencarian lowongan ke platform kerja Indonesia.
     *
     * @return array<string, string>
     */
    public function buildSearchLinks(string $query): array
    {
        $query = trim($query);
        $slug = Str::slug($query) ?: 'lowongan';
        $encoded = rawurlencode($query);

        return [
            'jobstreet' => "https://www.jobstreet.co.id/id/{$slug}-jobs",
            'glints' => "https://glints.com/id/opportunities/jobs/explore?keyword={$encoded}&country=ID",
            'linkedin' => "https://www.linkedin.com/jobs/search/?keywords={$encoded}&location=Indonesia",
            'kalibrr' => "https://www.kalibrr.id/home/te/{$slug}",
        ];
    }

    /**
     * Ubah model lowongan menjadi bentuk yang dikonsumsi frontend.
     *
     * @return array<string, mixed>
     */
    private function present(JobListing $job): array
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
            'company' => $job->company,
            'category' => $job->track,
            'track' => $job->track,
            'location' => $job->location,
            'type' => $job->type,
            'salary' => $job->salary,
            'description' => $job->description,
            'coverImageUrl' => $job->cover_image_url,
            'applyUrl' => $job->apply_url,
            'skills' => $skills,
            'matchScore' => 0,
        ];
    }

    /**
     * Hitung matchScore (0-100) berbasis irisan token skill (Jaccard)
     * dengan baseline relevansi untuk lowongan setrack dengan roadmap user.
     *
     * @param  list<string>  $userSkills
     * @param  list<string>  $jobSkills
     */
    private function matchScore(array $userSkills, array $jobSkills, ?string $jobTrack, ?string $preferredTrack): int
    {
        $userTokens = $this->tokenize($userSkills);
        $jobTokens = $this->tokenize($jobSkills);

        $score = 0.0;

        if ($userTokens !== [] && $jobTokens !== []) {
            $intersection = array_intersect($userTokens, $jobTokens);
            $union = array_unique(array_merge($userTokens, $jobTokens));

            if ($union !== []) {
                $score = (count($intersection) / count($union)) * 100;
            }
        }

        // Lowongan yang setrack dengan roadmap user tetap dianggap relevan.
        if ($preferredTrack !== null && $jobTrack !== null
            && mb_strtolower(trim($preferredTrack)) === mb_strtolower(trim($jobTrack))) {
            $score = max($score, 45.0);
        }

        return (int) round(min(100, max(0, $score)));
    }

    /**
     * Pecah daftar skill menjadi himpunan token kata yang dinormalisasi.
     *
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

    private function preferredTrack(User $user): ?string
    {
        $roadmap = $user->roadmaps()
            ->where('approved', true)
            ->latest()
            ->first()
            ?? $user->roadmaps()->latest()->first();

        return $roadmap?->track_name;
    }
}
