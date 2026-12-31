<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Roadmap;
use App\Models\RoadmapLevel;
use App\Models\Survey;
use App\Models\User;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

/**
 * Layanan Survei & Pembuatan Roadmap 5 Level
 * (config: services.gemini_materi — GEMINI_API_MATERI_KEY & GEMINI_MATERI_MODEL).
 * - 6 pertanyaan survei statis: langsung muncul, tanpa memanggil AI.
 * - Gemini hanya dipanggil sekali untuk menganalisis jawaban & membuat roadmap.
 * - Timeout 60 detik, maksimal 2 percobaan. Percobaan kedua memakai model cadangan.
 * - Detail error dicatat di laravel.log tanpa API key.
 */
class HermesSurveyService
{
    public const TOTAL_QUESTIONS = 6;

    private const MAX_ATTEMPTS = 2;

    private const ROADMAP_TIMEOUT = 60;

    /**
     * @param  array<int, array{step: int, question: string, answer: mixed}>  $history
     * @return array{step: int, id: string, question: string, type: string, options: array<int, string>, placeholder: string, mood: string}
     */
    public function nextQuestion(array $history, int $stepNumber): array
    {
        $step = max(1, min(self::TOTAL_QUESTIONS, $stepNumber));

        [$question, $type, $options, $placeholder, $mood] = match ($step) {
            1 => [
                'Halo! Aku Sky, asisten kariermu di Naikelas. Saat ini status atau latar belakangmu apa?',
                'single',
                ['Siswa SMK', 'Siswa SMA/MA', 'Fresh graduate (baru lulus)', 'Sedang mencari kerja atau pindah karier'],
                '',
                'greeting',
            ],
            2 => [
                'Jurusan atau bidang apa yang pernah kamu pelajari?',
                'text',
                [],
                'Contoh: RPL, Akuntansi, IPA',
                'thinking',
            ],
            3 => [
                'Bidang karier apa yang paling ingin kamu tuju?',
                'text',
                [],
                'Contoh: web developer, desain grafis, administrasi',
                'happy',
            ],
            4 => [
                'Keterampilan apa yang sudah kamu miliki sekarang?',
                'text',
                [],
                'Contoh: HTML, Microsoft Excel, komunikasi',
                'menunjuk',
            ],
            5 => [
                'Apa target kariermu dalam 3-6 bulan ke depan?',
                'text',
                [],
                'Contoh: dapat magang, punya portofolio',
                'thinking',
            ],
            default => [
                'Berapa jam per minggu kamu bisa belajar, dan apa kendala utamamu?',
                'text',
                [],
                'Contoh: 8 jam, sulit membagi waktu',
                'cheering',
            ],
        };

        return [
            'step' => $step,
            'id' => 'q'.$step,
            'question' => $question,
            'type' => $type,
            'options' => $options,
            'placeholder' => $placeholder,
            'mood' => $mood,
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>|array<string, mixed>  $answers
     * @return array{analysis: array<string, mixed>, roadmap: Roadmap}
     */
    public function analyzeAndCreateRoadmap(User $user, Survey $survey, array $answers): array
    {
        $answersJson = json_encode($answers, JSON_UNESCAPED_UNICODE);

        $systemPrompt = <<<'PROMPT'
Kamu Sky, konselor karier Naikelas. Analisis jawaban survei asli pengguna dan buat Roadmap Belajar TEPAT 5 LEVEL (Bahasa Indonesia).
Balas HANYA JSON valid tanpa markdown/teks lain:
{
  "analysis":{"summary":"2-3 kalimat","strengths":["..."],"gaps":["..."],"recommended_track":"...","career_goal":"...","weekly_hours":"..."},
  "roadmap":{
    "track_name":"...","career_goal":"...","weekly_hours":"...","weekly_target_sessions":3,"total_weeks":10,"summary":"...",
    "target_job_match":{"targetRole":"...","matchPercent":35,"requiredSkills":["..."],"ownedSkills":["..."],"missingSkills":["..."]},
    "levels":[{"level":1,"title":"...","duration":"2 minggu","skills":["..."],"reason":"..."}]
  }
}
Wajib: roadmap.levels tepat 5 item (level 1..5), masing-masing 3-4 skills singkat.
PROMPT;

        $decoded = $this->callGeminiJsonWithRetry(
            $systemPrompt,
            "Nama: {$user->name}\nJawaban survei: {$answersJson}\nBuat JSON analisis & roadmap 5 level.",
            temperature: 0.25,
            initialMaxTokens: 3072,
            timeout: self::ROADMAP_TIMEOUT,
            contextTag: 'survey_roadmap_analysis',
            validatorFn: function (array $data): void {
                $validator = Validator::make($data, [
                    'analysis' => ['required', 'array'],
                    'analysis.summary' => ['required', 'string', 'min:10'],
                    'analysis.strengths' => ['required', 'array', 'min:1'],
                    'analysis.gaps' => ['required', 'array', 'min:1'],
                    'roadmap' => ['required', 'array'],
                    'roadmap.track_name' => ['required', 'string', 'min:2'],
                    'roadmap.career_goal' => ['required', 'string', 'min:2'],
                    'roadmap.weekly_hours' => ['required', 'string'],
                    'roadmap.weekly_target_sessions' => ['nullable', 'integer', 'min:1', 'max:7'],
                    'roadmap.total_weeks' => ['nullable', 'integer', 'min:4', 'max:52'],
                    'roadmap.summary' => ['required', 'string'],
                    'roadmap.levels' => ['required', 'array', 'size:5'],
                    'roadmap.levels.*.title' => ['required', 'string', 'min:3'],
                    'roadmap.levels.*.duration' => ['required', 'string', 'min:2'],
                    'roadmap.levels.*.skills' => ['required', 'array', 'min:1'],
                    'roadmap.levels.*.reason' => ['required', 'string', 'min:5'],
                ]);

                if ($validator->fails()) {
                    throw new RuntimeException('FORMAT_INVALID: '.implode('; ', $validator->errors()->all()), 422);
                }
            }
        );

        $analysis = $decoded['analysis'];
        $rmData = $decoded['roadmap'];

        return DB::transaction(function () use ($user, $survey, $analysis, $rmData) {
            $survey->update(['analysis' => $analysis]);

            $nextVersion = ((int) $user->roadmaps()->max('version')) + 1;

            $roadmap = Roadmap::create([
                'user_id' => $user->id,
                'survey_id' => $survey->id,
                'version' => $nextVersion,
                'track_name' => trim((string) $rmData['track_name']),
                'career_goal' => trim((string) $rmData['career_goal']),
                'weekly_hours' => trim((string) $rmData['weekly_hours']),
                'weekly_target_sessions' => (int) ($rmData['weekly_target_sessions'] ?? 3),
                'total_weeks' => (int) ($rmData['total_weeks'] ?? 10),
                'approved' => false,
                'summary' => trim((string) $rmData['summary']),
                'target_job_match' => $rmData['target_job_match'] ?? null,
            ]);

            foreach (array_values($rmData['levels']) as $idx => $lvl) {
                $skills = array_values(array_map('strval', $lvl['skills']));

                // Ubah teks durasi ("2 minggu" / "1 bulan") menjadi jumlah minggu
                $duration = (string) $lvl['duration'];
                $weeks = preg_match('/\d+/', $duration, $match) === 1 ? (int) $match[0] : 2;
                if (stripos($duration, 'bulan') !== false) {
                    $weeks *= 4;
                }

                RoadmapLevel::create([
                    'roadmap_id' => $roadmap->id,
                    'level' => $idx + 1,
                    'title' => trim((string) $lvl['title']),
                    'target_skills' => $skills,
                    'weeks' => max(1, $weeks),
                    'status' => $idx === 0 ? 'in_progress' : 'locked',
                    'description' => 'Mempelajari '.implode(', ', $skills).'.',
                    'koko_reason' => trim((string) $lvl['reason']),
                ]);
            }

            return [
                'analysis' => $analysis,
                'roadmap' => $roadmap->load('levels'),
            ];
        });
    }

    /**
     * @param  callable(array<string, mixed>): void  $validatorFn
     * @return array<string, mixed>
     */
    private function callGeminiJsonWithRetry(
        string $systemPrompt,
        string $userPrompt,
        float $temperature,
        int $initialMaxTokens,
        int $timeout,
        string $contextTag,
        callable $validatorFn,
    ): array {
        $apiKey = trim((string) config('services.gemini_materi.api_key', ''));
        $model = trim((string) config('services.gemini_materi.model', 'gemini-4-hydrogen'));
        $baseUrl = rtrim((string) config('services.gemini_materi.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');
        $fallbackModel = trim((string) config('services.gemini_materi.fallback_model', '')) ?: $model;
        $models = [1 => $model, 2 => $fallbackModel];

        if ($apiKey === '') {
            Log::error('GEMINI_API_MATERI_KEY belum diatur di .env.', ['context' => $contextTag]);
            throw new RuntimeException('Layanan AI belum dikonfigurasi di server.', 503);
        }

        if (function_exists('set_time_limit')) {
            @set_time_limit(180);
        }

        $maxOutputTokens = $initialMaxTokens;

        for ($attempt = 1; $attempt <= self::MAX_ATTEMPTS; $attempt++) {
            $canRetry = $attempt < self::MAX_ATTEMPTS;
            $startedAt = microtime(true);
            // Percobaan 1 memakai model utama, percobaan 2 memakai model cadangan
            $model = $models[$attempt];
            $endpoint = "{$baseUrl}/models/{$model}:generateContent";

            try {
                // force_ip_resolve='v4' memaksa koneksi lewat IPv4
                $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                    ->connectTimeout(10)
                    ->timeout($timeout)
                    ->acceptJson()
                    ->withHeaders([
                        'x-goog-api-key' => $apiKey,
                    ])
                    ->post($endpoint, [
                        'systemInstruction' => [
                            'parts' => [['text' => $systemPrompt]],
                        ],
                        'contents' => [
                            [
                                'role' => 'user',
                                'parts' => [['text' => $userPrompt]],
                            ],
                        ],
                        'generationConfig' => [
                            'temperature' => $temperature,
                            'maxOutputTokens' => $maxOutputTokens,
                            'responseMimeType' => 'application/json',
                            'thinkingConfig' => [
                                'thinkingLevel' => 'low',
                            ],
                        ],
                    ]);
            } catch (ConnectionException $e) {
                Log::warning('Gemini Survey connection error', [
                    'context' => $contextTag,
                    'model' => $model,
                    'attempt' => $attempt,
                    'seconds' => round(microtime(true) - $startedAt, 1),
                    'error' => str_replace($apiKey, '[REDACTED]', $e->getMessage()),
                ]);

                if ($canRetry) {
                    sleep(2);

                    continue;
                }

                throw new RuntimeException('AI sedang sibuk, coba lagi.', 504, $e);
            }

            $status = $response->status();
            $json = $response->json();
            $finishReason = (string) data_get($json, 'candidates.0.finishReason', '');
            $content = $this->extractNonThoughtText(is_array($json) ? $json : []);

            Log::info('Gemini Survey raw response', [
                'context' => $contextTag,
                'model' => $model,
                'attempt' => $attempt,
                'seconds' => round(microtime(true) - $startedAt, 1),
                'max_output_tokens' => $maxOutputTokens,
                'status' => $status,
                'finish_reason' => $finishReason,
                'content_preview' => mb_substr($content, 0, 500),
            ]);

            if ($status === 429) {
                Log::warning('Gemini kuota habis', [
                    'context' => $contextTag,
                    'model' => $model,
                    'detail' => str_replace($apiKey, '[REDACTED]', mb_substr($response->body(), 0, 500)),
                ]);

                if ($canRetry && $models[$attempt + 1] !== $model) {
                    continue;
                }

                throw new RuntimeException('Kuota AI sedang habis, coba lagi nanti.', 429);
            }

            if ($status >= 500) {
                Log::warning('Gemini Survey transient HTTP error', [
                    'context' => $contextTag,
                    'model' => $model,
                    'status' => $status,
                    'attempt' => $attempt,
                    'detail' => str_replace($apiKey, '[REDACTED]', mb_substr($response->body(), 0, 240)),
                ]);

                if ($canRetry) {
                    sleep(2);

                    continue;
                }

                throw new RuntimeException('AI sedang sibuk, coba lagi.', 503);
            }

            if ($response->failed()) {
                Log::error('Gemini Survey non-retryable HTTP error', [
                    'context' => $contextTag,
                    'model' => $model,
                    'status' => $status,
                    'detail' => str_replace($apiKey, '[REDACTED]', mb_substr($response->body(), 0, 240)),
                ]);

                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }

            if (strtoupper($finishReason) === 'MAX_TOKENS' && $canRetry) {
                $maxOutputTokens = min((int) round($maxOutputTokens * 1.6), 4096);

                continue;
            }

            try {
                $decoded = $this->extractAndDecodeJson($content);
                $validatorFn($decoded);

                return $decoded;
            } catch (RuntimeException $e) {
                Log::warning('Gemini Survey JSON parse/validation failed', [
                    'context' => $contextTag,
                    'attempt' => $attempt,
                    'finish_reason' => $finishReason,
                    'error' => $e->getMessage(),
                ]);

                if ($canRetry) {
                    continue;
                }

                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }
        }

        throw new RuntimeException('AI sedang sibuk, coba lagi.', 503);
    }

    /**
     * Ambil teks jawaban dari candidates[0].content.parts sambil melewati thought parts.
     *
     * @param  array<string, mixed>  $json
     */
    private function extractNonThoughtText(array $json): string
    {
        $parts = data_get($json, 'candidates.0.content.parts', []);
        if (! is_array($parts)) {
            return '';
        }

        $chunks = [];
        foreach ($parts as $part) {
            if (! is_array($part) || ($part['thought'] ?? false) === true) {
                continue;
            }
            if (isset($part['text']) && is_string($part['text'])) {
                $chunks[] = $part['text'];
            }
        }

        return trim(implode('', $chunks));
    }

    /**
     * @return array<string, mixed>
     */
    private function extractAndDecodeJson(string $rawContent): array
    {
        $cleaned = trim($rawContent);

        if (preg_match('/```(?:json)?\s*(.*?)\s*```/is', $cleaned, $m) === 1) {
            $cleaned = trim($m[1]);
        }

        $firstBrace = strpos($cleaned, '{');
        $lastBrace = strrpos($cleaned, '}');
        if ($firstBrace === false || $lastBrace === false || $lastBrace <= $firstBrace) {
            throw new RuntimeException('Objek JSON tidak ditemukan di respons.', 502);
        }

        $jsonSlice = substr($cleaned, $firstBrace, $lastBrace - $firstBrace + 1);
        $jsonSlice = (string) preg_replace('/,\s*([}\]])/', '$1', $jsonSlice);

        $decoded = json_decode($jsonSlice, true);
        if (! is_array($decoded)) {
            throw new RuntimeException('JSON decode gagal: '.json_last_error_msg(), 502);
        }

        return $decoded;
    }
}
