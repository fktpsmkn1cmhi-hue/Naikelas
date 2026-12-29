<?php

declare(strict_types=1);

namespace App\Services\VideoMaterial;

use App\Models\RoadmapLevel;
use App\Models\RoadmapLevelSegment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

/**
 * Menghasilkan materi pembelajaran terstruktur per segmen untuk Level 1-5 Roadmap
 * menggunakan Gemini (config: services.gemini_materi — GEMINI_API_MATERI_KEY & GEMINI_MATERI_MODEL).
 * Output JSON wajib tervalidasi: judul, teks_layar, naskah_narasi, ekspresi, deskripsi_ilustrasi.
 */
class LevelLessonGeneratorService
{
    /**
     * @return array{segmen: array<int, array{judul: string, teks_layar: string, naskah_narasi: string, ekspresi: string, deskripsi_ilustrasi: string}>}
     */
    public function generateSegments(RoadmapLevel $level): array
    {
        $apiKey = (string) config('services.gemini_materi.api_key');
        $model = (string) config('services.gemini_materi.model', 'gemini-4-hydrogen');
        $timeout = (int) config('services.gemini_materi.timeout', 90);
        $baseUrl = rtrim((string) config('services.gemini_materi.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        if ($apiKey === '') {
            throw new RuntimeException('Konfigurasi GEMINI_API_MATERI_KEY belum diisi di file .env.', 503);
        }

        $roadmap = $level->roadmap;
        $skills = is_array($level->skills) ? implode(', ', $level->skills) : '';

        $systemPrompt = <<<'PROMPT'
Kamu adalah Sky, pengajar AI di aplikasi Naikelas. Buat materi pelajaran video interaktif untuk 1 level roadmap dalam 4 sampai 6 segmen berurutan (Bahasa Indonesia yang ramah, jelas, cocok untuk siswa SMK/SMA & fresh graduate).

ATURAN OUTPUT KERAS:
- Balas HANYA JSON valid sesuai skema di bawah.
- JANGAN tulis teks pembuka, JANGAN tulis teks penutup, JANGAN pakai blok markdown ```json.

SKEMA JSON WAJIB:
{
  "segmen": [
    {
      "judul": "Judul singkat segmen (3-7 kata)",
      "teks_layar": "Ringkasan poin penting di papan tulis (1-3 baris singkat).",
      "naskah_narasi": "Kalimat narasi ramah 2-3 kalimat yang akan dibacakan suara TTS dalam Bahasa Indonesia.",
      "ekspresi": "menjelaskan",
      "deskripsi_ilustrasi": "clean 16-bit pixel art illustration of a cozy modern workspace desk showing visual diagram of web layout blocks, warm ivory and soft blue palette, no text, no letters, no logos"
    }
  ]
}

ATURAN WAJIB:
- "ekspresi" HANYA boleh salah satu dari: menjelaskan, berpikir, senang, menyemangati, netral.
- "deskripsi_ilustrasi" WAJIB bahasa Inggris, konsisten bergaya "16-bit pixel art, warm ivory office palette, no text, no letters, no logos".
- Pastikan segmen 1 adalah pembuka (ekspresi: senang) dan segmen terakhir adalah penyemangat/latihan (ekspresi: menyemangati).
PROMPT;

        $userPrompt = sprintf(
            "Bidang: %s\nTarget karier: %s\nLevel %d: %s\nTarget skill: %s\nAlasan level ini: %s\n\nBalas HANYA JSON valid berisi 4-6 segmen pembelajaran terstruktur sekarang.",
            $roadmap?->track_name ?? 'Karier Digital',
            $roadmap?->career_goal ?? 'Siap Kerja',
            $level->level,
            $level->title,
            $skills,
            $level->koko_reason ?? '-'
        );

        $endpoint = "{$baseUrl}/models/{$model}:generateContent";
        $maxRetries = 2;
        $maxOutputTokens = 2400;
        $lastError = 'Gagal menghasilkan materi dari Gemini Materi.';
        $lastCode = 502;

        for ($attempt = 0; $attempt <= $maxRetries; $attempt++) {
            $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                ->connectTimeout(10)
                ->withHeaders([
                    'x-goog-api-key' => $apiKey,
                ])
                ->timeout($timeout)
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
                        'temperature' => 0.3,
                        'maxOutputTokens' => $maxOutputTokens,
                        'responseMimeType' => 'application/json',
                    ],
                ]);

            $status = $response->status();
            $json = $response->json();
            $finishReason = (string) data_get($json, 'candidates.0.finishReason', '');
            $content = (string) data_get($json, 'candidates.0.content.parts.0.text', '');

            Log::info('Gemini Materi raw response (level lesson)', [
                'level_id' => $level->id,
                'model' => $model,
                'attempt' => $attempt + 1,
                'status' => $status,
                'finish_reason' => $finishReason,
                'content_preview' => mb_substr($content, 0, 500),
            ]);

            if ($status === 429) {
                $lastError = 'Gemini Materi terkena batas permintaan (HTTP 429).';
                $lastCode = 429;
                if ($attempt < $maxRetries) {
                    sleep(min(max((int) ($response->header('Retry-After') ?: 3 * ($attempt + 1)), 3), 15));

                    continue;
                }
                throw new RuntimeException($lastError, 429);
            }

            if ($response->failed()) {
                $lastError = 'Gemini Materi gagal (HTTP '.$status.'): '.mb_substr($response->body(), 0, 220);
                $lastCode = $status;
                if ($attempt < $maxRetries && $response->serverError()) {
                    sleep(2 * ($attempt + 1));

                    continue;
                }
                throw new RuntimeException($lastError, $lastCode);
            }

            if (strtoupper($finishReason) === 'MAX_TOKENS' && $attempt < $maxRetries) {
                $maxOutputTokens = min((int) round($maxOutputTokens * 1.6), 4096);

                continue;
            }

            try {
                return $this->parseAndValidate($content);
            } catch (RuntimeException $e) {
                $lastError = $e->getMessage();
                $lastCode = $e->getCode() ?: 502;
                if ($attempt < $maxRetries) {
                    continue;
                }
            }
        }

        throw new RuntimeException($lastError, $lastCode);
    }

    /**
     * @return array{segmen: array<int, array{judul: string, teks_layar: string, naskah_narasi: string, ekspresi: string, deskripsi_ilustrasi: string}>}
     */
    private function parseAndValidate(string $raw): array
    {
        $cleaned = trim($raw);
        if (preg_match('/```(?:json)?\s*(.*?)\s*```/is', $cleaned, $m) === 1) {
            $cleaned = trim($m[1]);
        }
        $first = strpos($cleaned, '{');
        $last = strrpos($cleaned, '}');
        if ($first !== false && $last !== false && $last > $first) {
            $cleaned = substr($cleaned, $first, $last - $first + 1);
        }
        $cleaned = (string) preg_replace('/,\s*([}\]])/', '$1', $cleaned);

        $decoded = json_decode($cleaned, true);
        if (! is_array($decoded)) {
            throw new RuntimeException('JSON materi dari Gemini tidak valid: '.json_last_error_msg(), 422);
        }

        if (isset($decoded['segmen']) && is_array($decoded['segmen'])) {
            foreach ($decoded['segmen'] as $idx => $seg) {
                if (! is_array($seg)) {
                    continue;
                }
                $exp = mb_strtolower(trim((string) ($seg['ekspresi'] ?? 'menjelaskan')));
                $decoded['segmen'][$idx]['ekspresi'] = in_array($exp, RoadmapLevelSegment::ALLOWED_EXPRESSIONS, true)
                    ? $exp
                    : 'menjelaskan';

                $prompt = trim((string) ($seg['deskripsi_ilustrasi'] ?? ''));
                if ($prompt !== '' && ! str_contains(mb_strtolower($prompt), 'pixel art')) {
                    $prompt .= ', 16-bit pixel art, no text, no letters, no logos';
                }
                $decoded['segmen'][$idx]['deskripsi_ilustrasi'] = $prompt;
            }
        }

        $validator = Validator::make($decoded, [
            'segmen' => ['required', 'array', 'min:1', 'max:12'],
            'segmen.*.judul' => ['required', 'string', 'min:3', 'max:200'],
            'segmen.*.teks_layar' => ['required', 'string', 'min:5', 'max:1000'],
            'segmen.*.naskah_narasi' => ['required', 'string', 'min:10', 'max:1500'],
            'segmen.*.ekspresi' => ['required', 'string', 'in:'.implode(',', RoadmapLevelSegment::ALLOWED_EXPRESSIONS)],
            'segmen.*.deskripsi_ilustrasi' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        if ($validator->fails()) {
            throw new RuntimeException('Validasi JSON materi gagal: '.implode('; ', $validator->errors()->all()), 422);
        }

        /** @var array{segmen: array<int, array{judul: string, teks_layar: string, naskah_narasi: string, ekspresi: string, deskripsi_ilustrasi: string}>} $validated */
        $validated = $validator->validated();

        return $validated;
    }
}
