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
 * Layanan Survei AI & Pembuatan Roadmap 5 Level real-time menggunakan Gemini
 * (config: services.gemini_materi — GEMINI_API_MATERI_KEY & GEMINI_MATERI_MODEL=gemini-4-hydrogen).
 * - Mencatat respons mentah Gemini (status, finish_reason, content) ke storage/logs/laravel.log tanpa API key.
 * - Parser JSON tahan code fence & teks tambahan, retry maksimal 2 kali jika parsing gagal atau MAX_TOKENS.
 * - TANPA data dummy/fallback palsu.
 */
class HermesSurveyService
{
    public const TOTAL_QUESTIONS = 6;

    /**
     * Minta Gemini membuat 1 pertanyaan berikutnya (1..6) secara adaptif berdasarkan riwayat jawaban asli user.
     *
     * @param  array<int, array{step: int, question: string, answer: mixed}>  $history
     * @return array{step: int, id: string, question: string, type: string, options: array<int, string>, placeholder: string, mood: string}
     */
    public function nextQuestion(array $history, int $stepNumber): array
    {
        $stepNumber = max(1, min(self::TOTAL_QUESTIONS, $stepNumber));

        $topicGuide = match ($stepNumber) {
            1 => 'Latar belakang pendidikan/status saat ini (misalnya siswa SMK, siswa SMA, fresh graduate, atau sedang mencari kerja).',
            2 => 'Jurusan atau bidang yang pernah dipelajari / dikuasai sebelumnya, adaptif terhadap jawaban nomor 1.',
            3 => 'Bidang karier atau minat utama yang ingin dituju (misalnya web development, desain konten, administrasi digital, data, dsb.).',
            4 => 'Keterampilan teknis maupun non-teknis yang sudah dimiliki saat ini (boleh pilihan ganda atau input singkat).',
            5 => 'Tujuan karier spesifik yang ingin dicapai dalam 3-6 bulan ke depan.',
            default => 'Waktu belajar yang realistis bisa diluangkan per minggu dan kendala belajar utama.',
        };

        $historyText = $history === []
            ? 'Belum ada jawaban (ini pertanyaan pertama).'
            : json_encode($history, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        $systemPrompt = <<<PROMPT
Kamu adalah Sky, asisten karier AI ramah di aplikasi Naikelas untuk siswa SMK/SMA, fresh graduate, dan pencari kerja Indonesia.
Ajukan SATU pertanyaan survei nomor {$stepNumber} dari 6 dalam Bahasa Indonesia yang hangat, singkat, dan adaptif terhadap jawaban user sebelumnya.

Fokus pertanyaan nomor {$stepNumber}: {$topicGuide}

ATURAN OUTPUT KERAS:
- Balas HANYA JSON valid sesuai skema di bawah.
- JANGAN tulis teks pembuka, JANGAN tulis teks penutup, JANGAN pakai blok markdown ```json.
- Mulai langsung dengan karakter { dan akhiri langsung dengan karakter }.

SKEMA JSON WAJIB:
{
  "id": "q{$stepNumber}",
  "question": "Kalimat pertanyaan ramah dari Sky (maksimal 2 kalimat).",
  "type": "single",
  "options": ["Opsi 1", "Opsi 2", "Opsi 3", "Opsi 4"],
  "placeholder": "Contoh jawaban singkat (wajib diisi jika type = text)",
  "mood": "greeting"
}

Ketentuan field:
- "type": hanya "single", "multiple", atau "text".
- Jika "type" adalah "single" atau "multiple", "options" wajib 3 sampai 6 opsi.
- Jika "type" adalah "text", "options" boleh [] dan "placeholder" wajib diisi.
- "mood": salah satu dari "greeting", "thinking", "happy", "cheering", "menunjuk".
PROMPT;

        $userPrompt = "Riwayat survei user sejauh ini:\n{$historyText}\n\nBalas HANYA JSON valid untuk pertanyaan nomor {$stepNumber} dari 6.";

        $decoded = $this->callGeminiJsonWithRetry(
            $systemPrompt,
            $userPrompt,
            temperature: 0.3,
            initialMaxTokens: 700,
            contextTag: "survey_q{$stepNumber}",
            validatorFn: function (array $data): void {
                $validator = Validator::make($data, [
                    'question' => ['required', 'string', 'min:8', 'max:500'],
                    'type' => ['required', 'string', 'in:single,multiple,text'],
                    'options' => ['nullable', 'array'],
                    'options.*' => ['string', 'min:1', 'max:140'],
                    'placeholder' => ['nullable', 'string', 'max:180'],
                    'mood' => ['nullable', 'string'],
                ]);

                if ($validator->fails()) {
                    throw new RuntimeException(
                        'Validasi field pertanyaan Gemini gagal: '.implode('; ', $validator->errors()->all()),
                        422
                    );
                }
            }
        );

        $type = $decoded['type'];
        $options = array_values(array_filter(
            array_map(fn ($o) => trim((string) $o), $decoded['options'] ?? []),
            fn ($o) => $o !== ''
        ));

        if (in_array($type, ['single', 'multiple'], true) && count($options) < 2) {
            $type = 'text';
            $options = [];
        }

        $allowedMoods = ['greeting', 'thinking', 'happy', 'cheering', 'menunjuk', 'netral', 'ide', 'semangat', 'berpikir'];
        $mood = in_array($decoded['mood'] ?? '', $allowedMoods, true) ? $decoded['mood'] : 'greeting';

        return [
            'step' => $stepNumber,
            'id' => 'q'.$stepNumber,
            'question' => trim((string) $decoded['question']),
            'type' => $type,
            'options' => $options,
            'placeholder' => trim((string) ($decoded['placeholder'] ?? 'Ketik jawaban singkatmu di sini...')),
            'mood' => $mood,
        ];
    }

    /**
     * Analisis 6 jawaban asli user lewat Gemini dan simpan hasil analisis + Roadmap 5 Level ke DB.
     *
     * @param  array<int, array<string, mixed>>|array<string, mixed>  $answers
     * @return array{analysis: array<string, mixed>, roadmap: Roadmap}
     */
    public function analyzeAndCreateRoadmap(User $user, Survey $survey, array $answers): array
    {
        $answersJson = json_encode($answers, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        $systemPrompt = <<<'PROMPT'
Kamu adalah Sky, konselor karier AI Naikelas. Analisis jawaban survei asli pengguna berikut dan susun Roadmap Belajar TEPAT 5 LEVEL yang realistis, terarah, dan siap kerja dalam Bahasa Indonesia.

ATURAN OUTPUT KERAS:
- Balas HANYA JSON valid sesuai skema di bawah.
- JANGAN tulis teks pembuka, JANGAN tulis teks penutup, JANGAN pakai markdown ```json.
- Mulai langsung dengan { dan akhiri langsung dengan }.

SKEMA JSON WAJIB:
{
  "analysis": {
    "summary": "Ringkasan analisis potensi dan kebutuhan belajar pengguna (2-3 kalimat).",
    "strengths": ["Kekuatan 1", "Kekuatan 2"],
    "gaps": ["Skill kurang 1", "Skill kurang 2", "Skill kurang 3"],
    "recommended_track": "Nama bidang utama (mis. Web & Aplikasi Digital)",
    "career_goal": "Posisi kerja target singkat (mis. Junior Front-End Developer)",
    "weekly_hours": "6-8 jam / minggu"
  },
  "roadmap": {
    "track_name": "Nama bidang utama",
    "career_goal": "Posisi kerja target singkat",
    "weekly_hours": "6-8 jam / minggu",
    "weekly_target_sessions": 3,
    "total_weeks": 10,
    "summary": "Penjelasan singkat mengapa jalur 5 level ini cocok untuk pengguna.",
    "target_job_match": {
      "targetRole": "Posisi kerja target singkat",
      "matchPercent": 35,
      "requiredSkills": ["Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5"],
      "ownedSkills": ["Skill yang sudah dimiliki"],
      "missingSkills": ["Skill yang masih perlu dipelajari"]
    },
    "levels": [
      {
        "level": 1,
        "title": "Judul Level 1",
        "duration": "2 minggu",
        "skills": ["Skill A", "Skill B", "Skill C"],
        "reason": "Alasan spesifik Sky menyarankan level ini sesuai jawaban survei user."
      }
    ]
  }
}

ATURAN WAJIB:
- "roadmap.levels" HARUS berisi TEPAT 5 item berurutan level 1 sampai 5.
- Setiap level wajib punya title, duration, skills (3-5 item), dan reason.
PROMPT;

        $decoded = $this->callGeminiJsonWithRetry(
            $systemPrompt,
            "Jawaban survei asli pengguna ({$user->name}):\n{$answersJson}\n\nBalas HANYA JSON valid analisis dan roadmap 5 level sekarang.",
            temperature: 0.25,
            initialMaxTokens: 2400,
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
                    throw new RuntimeException(
                        'Validasi field analisis/roadmap Gemini gagal: '.implode('; ', $validator->errors()->all()),
                        422
                    );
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
                RoadmapLevel::create([
                    'roadmap_id' => $roadmap->id,
                    'level' => $idx + 1,
                    'title' => trim((string) $lvl['title']),
                    'duration' => trim((string) $lvl['duration']),
                    'skills' => array_values(array_map('strval', $lvl['skills'])),
                    'status' => $idx === 0 ? 'in_progress' : 'locked',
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
     * Panggil Gemini Materi (GEMINI_API_MATERI_KEY & GEMINI_MATERI_MODEL) dengan logging aman,
     * parser JSON tahan gangguan, retry maksimal 2 kali, dan naikkan maxOutputTokens bila MAX_TOKENS.
     *
     * @param  callable(array<string, mixed>): void  $validatorFn
     * @return array<string, mixed>
     */
    private function callGeminiJsonWithRetry(
        string $systemPrompt,
        string $userPrompt,
        float $temperature,
        int $initialMaxTokens,
        string $contextTag,
        callable $validatorFn,
    ): array {
        $apiKey = (string) config('services.gemini_materi.api_key');
        $model = (string) config('services.gemini_materi.model', 'gemini-4-hydrogen');
        $timeout = (int) config('services.gemini_materi.timeout', 90);
        $baseUrl = rtrim((string) config('services.gemini_materi.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        if ($apiKey === '') {
            throw new RuntimeException('Konfigurasi GEMINI_API_MATERI_KEY belum tersedia di file .env.', 503);
        }

        $endpoint = "{$baseUrl}/models/{$model}:generateContent";
        $maxParseRetries = 2;
        $maxOutputTokens = $initialMaxTokens;
        $lastError = 'Gagal memproses respons AI Gemini.';
        $lastCode = 502;

        for ($attempt = 0; $attempt <= $maxParseRetries; $attempt++) {
            try {
                $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                    ->connectTimeout(10)
                    ->withHeaders([
                        'x-goog-api-key' => $apiKey,
                    ])
                    ->timeout(min($timeout, 35))
                    ->acceptJson()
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
                        ],
                    ]);
            } catch (ConnectionException $e) {
                $lastError = 'Koneksi ke server Gemini timeout atau gagal terhubung: '.$e->getMessage();
                $lastCode = 504;
                Log::warning('Gemini Materi connection timeout/error', [
                    'context' => $contextTag,
                    'attempt' => $attempt + 1,
                    'model' => $model,
                    'error' => $e->getMessage(),
                ]);
                if ($attempt < $maxParseRetries) {
                    continue;
                }
                throw new RuntimeException($lastError, 504);
            }

            $status = $response->status();
            $json = $response->json();
            $content = (string) data_get($json, 'candidates.0.content.parts.0.text', '');
            $finishReason = (string) data_get($json, 'candidates.0.finishReason', '');

            Log::info('Gemini Materi raw response (survey)', [
                'context' => $contextTag,
                'attempt' => $attempt + 1,
                'model' => $model,
                'max_output_tokens' => $maxOutputTokens,
                'status' => $status,
                'finish_reason' => $finishReason,
                'content' => $content,
            ]);

            if ($status === 429) {
                $lastError = 'Layanan AI Gemini sedang terkena batas permintaan (HTTP 429). Silakan coba lagi sebentar.';
                $lastCode = 429;
                if ($attempt < $maxParseRetries) {
                    sleep(min(max((int) ($response->header('Retry-After') ?: (2 * ($attempt + 1))), 2), 12));

                    continue;
                }
                throw new RuntimeException($lastError, 429);
            }

            if ($response->failed()) {
                $errMsg = (string) data_get($json, 'error.message', mb_substr($response->body(), 0, 220));
                $lastError = 'Gemini mengembalikan HTTP '.$status.': '.$errMsg;
                $lastCode = $status;
                if ($attempt < $maxParseRetries && $response->serverError()) {
                    sleep(2 * ($attempt + 1));

                    continue;
                }
                throw new RuntimeException($lastError, $lastCode);
            }

            if (strtoupper($finishReason) === 'MAX_TOKENS') {
                $lastError = 'Respons Gemini terpotong karena batas maxOutputTokens (MAX_TOKENS).';
                $lastCode = 502;
                if ($attempt < $maxParseRetries) {
                    $maxOutputTokens = min((int) round($maxOutputTokens * 1.6), 4096);

                    continue;
                }
            }

            if (trim($content) === '') {
                $lastError = 'Respons Gemini kosong (candidates.0.content.parts.0.text tidak ada).';
                $lastCode = 502;
                if ($attempt < $maxParseRetries) {
                    continue;
                }
                throw new RuntimeException($lastError, $lastCode);
            }

            try {
                $decoded = $this->extractAndDecodeJson($content);
                $validatorFn($decoded);

                return $decoded;
            } catch (RuntimeException $e) {
                $lastError = $e->getMessage();
                $lastCode = $e->getCode() ?: 502;
                Log::warning('Gemini JSON parse/validation failed, retrying if attempts remain', [
                    'context' => $contextTag,
                    'attempt' => $attempt + 1,
                    'finish_reason' => $finishReason,
                    'error' => $lastError,
                ]);
                if ($attempt < $maxParseRetries) {
                    continue;
                }
            }
        }

        throw new RuntimeException($lastError, $lastCode);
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
            throw new RuntimeException('Respons Gemini tidak mengandung objek JSON yang utuh.', 502);
        }

        $jsonSlice = substr($cleaned, $firstBrace, $lastBrace - $firstBrace + 1);
        $jsonSlice = (string) preg_replace('/,\s*([}\]])/', '$1', $jsonSlice);

        $decoded = json_decode($jsonSlice, true);
        if (! is_array($decoded)) {
            throw new RuntimeException('Respons JSON dari Gemini tidak dapat dibaca: '.json_last_error_msg(), 502);
        }

        return $decoded;
    }
}
