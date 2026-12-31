<?php

declare(strict_types=1);

namespace App\Services\VideoMaterial;

use App\Models\VideoMaterialSegment;
use Illuminate\Http\Client\ConnectionException;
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
    private const MAX_RETRIES = 1;

    /**
     * @return array{bagian: array<int, array{teks: string, ekspresi: string, prompt_gambar: string}>}
     */
    public function generateScript(string $title, string $sourceContent): array
    {
        $apiKey = trim((string) config('services.gemini_materi.api_key', ''));
        $model = trim((string) config('services.gemini_lesson.model', 'gemini-3.5-flash-lite'));
        $fallbackModel = trim((string) config('services.gemini_lesson.fallback_model', '')) ?: $model;
        $timeout = max(90, (int) config('services.gemini_materi.timeout', 90));
        $baseUrl = rtrim((string) config('services.gemini_materi.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        if ($apiKey === '') {
            Log::error('GEMINI_API_MATERI_KEY belum diisi di .env.');
            throw new RuntimeException('Layanan AI belum dikonfigurasi di server.', 503);
        }

        $systemPrompt = <<<'PROMPT'
Ubah materi admin menjadi bagian-bagian narasi video edukasi ramah (Bahasa Indonesia) untuk Sky di Naikelas.
Jika materi berisi beberapa judul "###", semuanya harus dibahas berurutan dalam satu video.
Balas HANYA JSON valid tanpa markdown/teks lain:
{"bagian":[{"teks":"1-2 kalimat narasi","ekspresi":"netral|menunjuk|ide|semangat|berpikir","prompt_gambar":"English prompt, 16-bit pixel art, no text, no logos"}]}
PROMPT;

        $chapterCount = max(1, preg_match_all('/^### /m', $sourceContent));
        $parts = $chapterCount === 1 ? '4-7' : min(12, $chapterCount * 2).'-'.min(14, $chapterCount * 2 + 2);
        $userPrompt = "Judul: {$title}\nJumlah bagian: {$parts}\nMateri:\n".mb_substr($sourceContent, 0, 26000)."\nBuat JSON sekarang.";
        $models = [$model, $fallbackModel];
        $maxOutputTokens = $chapterCount > 1 ? 6144 : 2560;

        for ($attempt = 0; $attempt <= self::MAX_RETRIES; $attempt++) {
            // Percobaan pertama model utama, berikutnya model cadangan
            $model = $models[$attempt];
            $endpoint = "{$baseUrl}/models/{$model}:generateContent";

            try {
                $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                    ->connectTimeout(10)
                    ->timeout($timeout)
                    ->acceptJson()
                    ->withHeaders(['x-goog-api-key' => $apiKey])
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
                            'thinkingConfig' => [
                                'thinkingLevel' => 'low',
                            ],
                        ],
                    ]);
            } catch (ConnectionException $e) {
                Log::warning('Gemini Materi connection error (admin script)', [
                    'model' => $model,
                    'attempt' => $attempt + 1,
                    'error' => str_replace($apiKey, '[REDACTED]', $e->getMessage()),
                ]);

                if ($attempt < self::MAX_RETRIES) {
                    sleep(min(15, 2 ** ($attempt + 1)));

                    continue;
                }

                throw new RuntimeException('AI sedang sibuk, coba lagi.', 504, $e);
            }

            $status = $response->status();
            $json = $response->json();
            $finishReason = (string) data_get($json, 'candidates.0.finishReason', '');
            $content = $this->extractNonThoughtText(is_array($json) ? $json : []);

            Log::info('Gemini Materi raw response (admin video script)', [
                'model' => $model,
                'attempt' => $attempt + 1,
                'status' => $status,
                'finish_reason' => $finishReason,
                'content_preview' => mb_substr($content, 0, 500),
            ]);

            if ($status === 429 || $status >= 500) {
                if ($attempt < self::MAX_RETRIES) {
                    $wait = (int) ($response->header('Retry-After') ?: (2 ** ($attempt + 1)));
                    sleep(min(max($wait, 2), 15));

                    continue;
                }
                throw new RuntimeException('AI sedang sibuk, coba lagi.', $status === 429 ? 429 : 503);
            }

            if ($response->failed()) {
                Log::error('Gemini Materi failed (admin script)', [
                    'status' => $status,
                    'detail' => str_replace($apiKey, '[REDACTED]', mb_substr($response->body(), 0, 240)),
                ]);
                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }

            if (strtoupper($finishReason) === 'MAX_TOKENS' && $attempt < self::MAX_RETRIES) {
                $maxOutputTokens = min((int) round($maxOutputTokens * 1.5), 8192);

                continue;
            }

            try {
                return $this->parseAndValidateScript($content);
            } catch (RuntimeException $e) {
                Log::warning('Gemini Materi script JSON invalid', [
                    'attempt' => $attempt + 1,
                    'error' => $e->getMessage(),
                ]);
                if ($attempt < self::MAX_RETRIES) {
                    continue;
                }
                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }
        }

        throw new RuntimeException('AI sedang sibuk, coba lagi.', 503);
    }

    /**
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
