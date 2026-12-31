<?php

declare(strict_types=1);

namespace App\Services\VideoMaterial;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * Menghasilkan audio narasi WAV menggunakan Gemini TTS (voice: Kore).
 */
class GeminiTtsService
{
    private const MAX_RETRIES = 3;

    public function generateAudio(string $text, int $materialId, int $orderIndex): string
    {
        $apiKey = trim((string) config('services.gemini_tts.api_key', ''));
        $model = trim((string) config('services.gemini_tts.model', 'gemini-2.5-flash-preview-tts'));
        $voice = trim((string) config('services.gemini_tts.voice', 'Kore'));
        $timeout = max(90, (int) config('services.gemini_tts.timeout', 90));
        $baseUrl = rtrim((string) config('services.gemini_tts.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        if ($apiKey === '') {
            Log::error('GEMINI_TTS_API_KEY / GEMINI_API_KEY belum diisi di .env.');
            throw new RuntimeException('Layanan suara AI belum dikonfigurasi di server.', 503);
        }

        $endpoint = "{$baseUrl}/models/{$model}:generateContent";
        $payload = [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $text],
                    ],
                ],
            ],
            'generationConfig' => [
                'responseModalities' => ['AUDIO'],
                'speechConfig' => [
                    'voiceConfig' => [
                        'prebuiltVoiceConfig' => [
                            'voiceName' => $voice,
                        ],
                    ],
                ],
            ],
        ];

        for ($attempt = 0; $attempt <= self::MAX_RETRIES; $attempt++) {
            try {
                $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                    ->connectTimeout(10)
                    ->timeout($timeout)
                    ->acceptJson()
                    ->withHeaders([
                        'x-goog-api-key' => $apiKey,
                    ])
                    ->post($endpoint, $payload);
            } catch (ConnectionException $e) {
                Log::warning('Gemini TTS connection error', [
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
            if ($status === 429 || $status >= 500) {
                Log::warning('Gemini TTS transient HTTP error', [
                    'model' => $model,
                    'status' => $status,
                    'attempt' => $attempt + 1,
                    'detail' => str_replace($apiKey, '[REDACTED]', mb_substr($response->body(), 0, 240)),
                ]);

                if ($attempt < self::MAX_RETRIES) {
                    $wait = (int) ($response->header('Retry-After') ?: (2 ** ($attempt + 1)));
                    sleep(min(max($wait, 2), 15));

                    continue;
                }

                throw new RuntimeException('AI sedang sibuk, coba lagi.', $status === 429 ? 429 : 503);
            }

            if ($response->failed()) {
                Log::error('Gemini TTS non-retryable HTTP error', [
                    'model' => $model,
                    'status' => $status,
                    'detail' => str_replace($apiKey, '[REDACTED]', mb_substr($response->body(), 0, 240)),
                ]);

                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }

            $inlineData = data_get($response->json(), 'candidates.0.content.parts.0.inlineData');
            $base64 = (string) data_get($inlineData, 'data', '');
            $mimeType = (string) data_get($inlineData, 'mimeType', 'audio/wav');

            if ($base64 === '') {
                Log::error('Gemini TTS response missing inlineData.data', ['model' => $model]);
                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }

            $binary = base64_decode($base64, true);
            if ($binary === false) {
                Log::error('Gemini TTS failed base64 decode', ['model' => $model]);
                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }

            if (! str_starts_with($binary, 'RIFF')) {
                $sampleRate = 24000;
                if (preg_match('/rate=(\d+)/i', $mimeType, $m) === 1) {
                    $sampleRate = (int) $m[1];
                }
                $binary = $this->wrapPcmAsWav($binary, $sampleRate, 1, 16);
            }

            $relativePath = sprintf('video-materi/%d/bagian-%02d.wav', $materialId, $orderIndex);
            Storage::disk('public')->put($relativePath, $binary);

            return $relativePath;
        }

        throw new RuntimeException('AI sedang sibuk, coba lagi.', 503);
    }

    private function wrapPcmAsWav(string $pcmData, int $sampleRate, int $channels, int $bitsPerSample): string
    {
        $dataSize = strlen($pcmData);
        $byteRate = $sampleRate * $channels * ($bitsPerSample / 8);
        $blockAlign = $channels * ($bitsPerSample / 8);
        $chunkSize = 36 + $dataSize;

        $header = pack(
            'A4VA4A4VvvVVvvA4V',
            'RIFF',
            $chunkSize,
            'WAVE',
            'fmt ',
            16,
            1,
            $channels,
            $sampleRate,
            (int) $byteRate,
            (int) $blockAlign,
            $bitsPerSample,
            'data',
            $dataSize
        );

        return $header.$pcmData;
    }
}
