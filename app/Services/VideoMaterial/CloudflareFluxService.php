<?php

declare(strict_types=1);

namespace App\Services\VideoMaterial;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * Menghasilkan ilustrasi pixel art JPG menggunakan Cloudflare Workers AI (FLUX.1-schnell).
 */
class CloudflareFluxService
{
    public function generateImage(string $prompt, int $materialId, int $orderIndex): string
    {
        $accountId = (string) config('services.cloudflare_flux.account_id');
        $apiToken = (string) config('services.cloudflare_flux.api_token');
        $model = (string) config('services.cloudflare_flux.model', '@cf/black-forest-labs/flux-1-schnell');
        $timeout = (int) config('services.cloudflare_flux.timeout', 90);

        if ($accountId === '' || $apiToken === '') {
            throw new RuntimeException('Konfigurasi CLOUDFLARE_ACCOUNT_ID atau CLOUDFLARE_API_TOKEN belum diisi di .env.', 500);
        }

        $endpoint = "https://api.cloudflare.com/client/v4/accounts/{$accountId}/ai/run/{$model}";
        $maxAttempts = 3;

        for ($attempt = 1; $attempt <= $maxAttempts; $attempt++) {
            $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                ->connectTimeout(10)
                ->withToken($apiToken)
                ->timeout($timeout)
                ->acceptJson()
                ->post($endpoint, [
                    'prompt' => $prompt,
                ]);

            if ($response->status() === 429) {
                if ($attempt < $maxAttempts) {
                    $wait = (int) ($response->header('Retry-After') ?: (3 * $attempt));
                    sleep(min(max($wait, 3), 20));

                    continue;
                }

                throw new RuntimeException('Cloudflare FLUX terkena batas permintaan (HTTP 429).', 429);
            }

            if ($response->failed()) {
                if ($attempt < $maxAttempts && $response->serverError()) {
                    sleep(2 * $attempt);

                    continue;
                }

                throw new RuntimeException(
                    'Cloudflare FLUX gagal (HTTP '.$response->status().'): '.mb_substr($response->body(), 0, 240),
                    $response->status()
                );
            }

            $base64 = (string) data_get($response->json(), 'result.image', '');
            if ($base64 === '') {
                throw new RuntimeException('Respons Cloudflare FLUX tidak memiliki result.image.', 502);
            }

            $binary = base64_decode($base64, true);
            if ($binary === false) {
                throw new RuntimeException('Gagal mendekode base64 gambar dari Cloudflare FLUX.', 502);
            }

            $relativePath = sprintf('video-materi/%d/bagian-%02d.jpg', $materialId, $orderIndex);
            Storage::disk('public')->put($relativePath, $binary);

            return $relativePath;
        }

        throw new RuntimeException('Gagal membuat gambar FLUX setelah beberapa percobaan.', 502);
    }
}
