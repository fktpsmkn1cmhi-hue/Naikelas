<?php

declare(strict_types=1);

namespace App\Services\VideoMaterial;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * Menghasilkan audio narasi WAV menggunakan Gemini TTS (voice: Kore).
 */
class GeminiTtsService
{
    public function generateAudio(string $text, int $materialId, int $orderIndex): string
    {
        $apiKey = (string) config('services.gemini_tts.api_key');
        $model = (string) config('services.gemini_tts.model', 'gemini-2.5-flash-preview-tts');
        $voice = (string) config('services.gemini_tts.voice', 'Kore');
        $timeout = (int) config('services.gemini_tts.timeout', 90);
        $baseUrl = rtrim((string) config('services.gemini_tts.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        if ($apiKey === '') {
            throw new RuntimeException('Konfigurasi GEMINI_TTS_API_KEY / GEMINI_API_KEY belum diisi di .env.', 500);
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

        $maxAttempts = 3;

        for ($attempt = 1; $attempt <= $maxAttempts; $attempt++) {
            $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                ->connectTimeout(10)
                ->withHeaders([
                    'x-goog-api-key' => $apiKey,
                ])
                ->timeout($timeout)
                ->acceptJson()
                ->post($endpoint, $payload);

            if ($response->status() === 429) {
                if ($attempt < $maxAttempts) {
                    $wait = (int) ($response->header('Retry-After') ?: (4 * $attempt));
                    sleep(min(max($wait, 4), 25));

                    continue;
                }

                throw new RuntimeException('Gemini TTS terkena batas permintaan (HTTP 429).', 429);
            }

            if ($response->failed()) {
                if ($attempt < $maxAttempts && $response->serverError()) {
                    sleep(2 * $attempt);

                    continue;
                }

                throw new RuntimeException(
                    'Gemini TTS gagal (HTTP '.$response->status().'): '.mb_substr($response->body(), 0, 240),
                    $response->status()
                );
            }

            $inlineData = data_get($response->json(), 'candidates.0.content.parts.0.inlineData');
            $base64 = (string) data_get($inlineData, 'data', '');
            $mimeType = (string) data_get($inlineData, 'mimeType', 'audio/wav');

            if ($base64 === '') {
                throw new RuntimeException('Respons Gemini TTS tidak mengandung inlineData.data audio.', 502);
            }

            $binary = base64_decode($base64, true);
            if ($binary === false) {
                throw new RuntimeException('Gagal mendekode base64 audio dari Gemini TTS.', 502);
            }

            // Jika Gemini mengembalikan raw PCM (audio/L16) tanpa header RIFF, bungkus menjadi WAV standar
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

        throw new RuntimeException('Gagal membuat audio Gemini TTS setelah beberapa percobaan.', 502);
    }

    /**
     * Membungkus raw PCM 16-bit menjadi file WAV RIFF agar langsung dapat diputar elemen <audio> browser.
     */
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
            1, // PCM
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
