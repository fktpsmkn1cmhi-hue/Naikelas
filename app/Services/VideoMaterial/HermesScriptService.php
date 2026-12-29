<?php

declare(strict_types=1);

namespace App\Services\VideoMaterial;

use App\Models\VideoMaterialSegment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

/**
 * Menghasilkan naskah JSON video materi otomatis menggunakan Gemini Materi
 * (config: services.gemini_materi — GEMINI_API_MATERI_KEY & GEMINI_MATERI_MODEL).
 */
class HermesScriptService
{
    /**
     * @return array{bagian: array<int, array{teks: string, ekspresi: string, prompt_gambar: string}>}
     */
    public function generateScript(string $title, string $sourceContent): array
    {
        $apiKey = (string) config('services.gemini_materi.api_key');
        $model = (string) config('services.gemini_materi.model', 'gemini-4-hydrogen');
        $timeout = (int) config('services.gemini_materi.timeout', 90);
        $baseUrl = rtrim((string) config('services.gemini_materi.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        if ($apiKey === '') {
            throw new RuntimeException('Konfigurasi GEMINI_API_MATERI_KEY belum diisi di file .env.', 503);
        }

        $systemPrompt = <<<'PROMPT'
Kamu adalah penulis naskah video edukasi singkat untuk aplikasi Naikelas (sasaran: siswa SMK/SMA, fresh graduate, dan pencari kerja).
Ubah materi dari admin menjadi 4 sampai 7 bagian narasi pendek dalam bahasa Indonesia yang ramah, jelas, dan mudah diikuti.

ATURAN OUTPUT KERAS:
- Balas HANYA JSON valid tanpa teks pembuka, tanpa teks penutup, tanpa markdown ```json.

SKEMA JSON WAJIB:
{
  "bagian": [
    {
      "teks": "Kalimat narasi 1-2 kalimat bahasa Indonesia yang enak didengar saat dibacakan oleh Sky.",
      "ekspresi": "semangat",
      "prompt_gambar": "cozy sunlit desk with laptop showing clean code layout, 16-bit pixel art, warm ivory palette, no text, no logos"
    }
  ]
}

ATURAN WAJIB:
- "ekspresi" HANYA boleh salah satu dari: netral, menunjuk, ide, semangat, berpikir.
- "prompt_gambar" WAJIB bahasa Inggris dan selalu sertakan "16-bit pixel art, no text, no logos".
- Jangan tambahkan key lain di luar format tersebut.
PROMPT;

        $userPrompt = "Judul materi: {$title}\n\nIsi materi:\n{$sourceContent}\n\nBalas HANYA JSON valid sekarang.";
        $endpoint = "{$baseUrl}/models/{$model}:generateContent";

        $maxRetries = 2;
        $maxOutputTokens = 2000;
        $lastError = 'Gagal menghubungi Gemini Materi.';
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

            Log::info('Gemini Materi raw response (admin video script)', [
                'model' => $model,
                'attempt' => $attempt + 1,
                'status' => $status,
                'finish_reason' => $finishReason,
                'content_preview' => mb_substr($content, 0, 500),
            ]);

            if ($status === 429) {
                $lastError = 'Gemini Materi sedang terkena batas permintaan (HTTP 429).';
                $lastCode = 429;
                if ($attempt < $maxRetries) {
                    $wait = (int) ($response->header('Retry-After') ?: (3 * ($attempt + 1)));
                    sleep(min(max($wait, 3), 15));

                    continue;
                }

                throw new RuntimeException($lastError, 429);
            }

            if ($response->failed()) {
                $lastError = 'Gemini Materi mengembalikan HTTP '.$status.': '.mb_substr($response->body(), 0, 240);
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

            if (trim($content) === '') {
                $lastError = 'Respons Gemini Materi kosong.';
                if ($attempt < $maxRetries) {
                    continue;
                }
                throw new RuntimeException($lastError, 502);
            }

            try {
                return $this->parseAndValidateScript($content);
            } catch (RuntimeException $e) {
                $lastError = $e->getMessage();
                $lastCode = $e->getCode() ?: 422;
                if ($attempt < $maxRetries) {
                    continue;
                }
            }
        }

        throw new RuntimeException($lastError, $lastCode);
    }

    /**
     * @return array{bagian: array<int, array{teks: string, ekspresi: string, prompt_gambar: string}>}
     */
    public function parseAndValidateScript(string $rawText): array
    {
        $cleaned = trim($rawText);

        if (preg_match('/```(?:json)?\s*(.*?)\s*```/is', $cleaned, $matches) === 1) {
            $cleaned = trim($matches[1]);
        }

        $firstBrace = strpos($cleaned, '{');
        $lastBrace = strrpos($cleaned, '}');
        if ($firstBrace !== false && $lastBrace !== false && $lastBrace > $firstBrace) {
            $cleaned = substr($cleaned, $firstBrace, $lastBrace - $firstBrace + 1);
        }

        $cleaned = (string) preg_replace('/,\s*([}\]])/', '$1', $cleaned);

        $decoded = json_decode($cleaned, true);
        if (! is_array($decoded)) {
            throw new RuntimeException('JSON dari Gemini Materi tidak valid: '.json_last_error_msg(), 422);
        }

        if (isset($decoded['bagian']) && is_array($decoded['bagian'])) {
            foreach ($decoded['bagian'] as $idx => $item) {
                if (! is_array($item)) {
                    continue;
                }

                $rawExp = mb_strtolower(trim((string) ($item['ekspresi'] ?? 'netral')));
                $decoded['bagian'][$idx]['ekspresi'] = in_array($rawExp, VideoMaterialSegment::ALLOWED_EXPRESSIONS, true)
                    ? $rawExp
                    : 'netral';

                $promptImg = trim((string) ($item['prompt_gambar'] ?? ''));
                if ($promptImg !== '' && ! str_contains(mb_strtolower($promptImg), 'pixel art')) {
                    $promptImg .= ', 16-bit pixel art, no text, no logos';
                }
                $decoded['bagian'][$idx]['prompt_gambar'] = $promptImg;
                $decoded['bagian'][$idx]['teks'] = trim((string) ($item['teks'] ?? ''));
            }
        }

        $validator = Validator::make($decoded, [
            'bagian' => ['required', 'array', 'min:1', 'max:15'],
            'bagian.*.teks' => ['required', 'string', 'min:5', 'max:1000'],
            'bagian.*.ekspresi' => ['required', 'string', 'in:'.implode(',', VideoMaterialSegment::ALLOWED_EXPRESSIONS)],
            'bagian.*.prompt_gambar' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        if ($validator->fails()) {
            throw new RuntimeException(
                'Validasi naskah JSON Gemini Materi gagal: '.implode('; ', $validator->errors()->all()),
                422
            );
        }

        /** @var array{bagian: array<int, array{teks: string, ekspresi: string, prompt_gambar: string}>} $validated */
        $validated = $validator->validated();

        return $validated;
    }
}
