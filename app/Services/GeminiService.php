<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class GeminiService
{
    private const DEFAULT_MAX_RETRIES = 3;

    private const MAX_BACKOFF_SECONDS = 15;

    private string $apiKey;

    private string $model;

    private int $maxTurns;

    private int $timeout;

    private string $baseUrl;

    public function __construct()
    {
        $this->apiKey = trim((string) config('services.gemini.api_key', ''));
        $this->model = trim((string) config('services.gemini.model', 'gemini-4-hydrogen'));
        $this->maxTurns = max(1, (int) config('services.gemini.max_turns', 6));
        $this->timeout = max(1, (int) config('services.gemini.timeout', 30));
        $this->baseUrl = rtrim((string) config(
            'services.gemini.base_url',
            'https://generativelanguage.googleapis.com/v1beta',
        ), '/');
    }

    public function isConfigured(): bool
    {
        return $this->apiKey !== '';
    }

    public function getModel(): string
    {
        return $this->model;
    }

    public function getMaxTurns(): int
    {
        return $this->maxTurns;
    }

    /**
     * Kirim permintaan generateContent ke Gemini API.
     *
     * @param  string|array<int, array<string, mixed>>  $contents
     * @param  array{
     *     model?: string,
     *     systemInstruction?: string|array<string, mixed>,
     *     tools?: array<int, array<string, mixed>>,
     *     toolConfig?: array<string, mixed>,
     *     responseSchema?: array<string, mixed>,
     *     responseMimeType?: string,
     *     generationConfig?: array<string, mixed>,
     *     safetySettings?: array<int, array<string, mixed>>,
     *     maxRetries?: int,
     * }  $options
     * @return array<string, mixed>
     */
    public function generate(string|array $contents, array $options = []): array
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('GEMINI_API_KEY belum diatur di file .env.', 503);
        }

        $model = trim((string) ($options['model'] ?? $this->model));
        if ($model === '') {
            throw new RuntimeException('GEMINI_MODEL belum diatur dengan benar.', 500);
        }

        $payload = $this->buildPayload($contents, $options);
        $url = "{$this->baseUrl}/models/{$model}:generateContent";
        $maxRetries = max(0, (int) ($options['maxRetries'] ?? self::DEFAULT_MAX_RETRIES));

        $attempt = 0;

        while (true) {
            try {
                $response = Http::timeout($this->timeout)
                    ->acceptJson()
                    ->withHeaders([
                        'x-goog-api-key' => $this->apiKey,
                        'Content-Type' => 'application/json',
                    ])
                    ->post($url, $payload);
            } catch (ConnectionException $e) {
                Log::warning('Gemini API connection error', [
                    'model' => $model,
                    'attempt' => $attempt + 1,
                    'message' => $this->sanitizeMessage($e->getMessage()),
                ]);

                throw new RuntimeException(
                    'Gagal terhubung ke layanan Gemini API (timeout atau masalah jaringan).',
                    504,
                    $e,
                );
            }

            if ($response->successful()) {
                $data = $response->json();

                if (! is_array($data)) {
                    throw new RuntimeException('Respons dari Gemini API tidak berupa JSON yang valid.', 502);
                }

                return $data;
            }

            if ($response->status() === 429 && $attempt < $maxRetries) {
                $delayMicros = $this->calculateBackoffMicroseconds($response, $attempt);
                Log::warning('Gemini API rate limit (HTTP 429), retrying', [
                    'model' => $model,
                    'attempt' => $attempt + 1,
                    'max_retries' => $maxRetries,
                    'delay_ms' => (int) round($delayMicros / 1000),
                ]);

                usleep($delayMicros);
                $attempt++;

                continue;
            }

            $status = $response->status();
            $errorMessage = $this->extractErrorMessage($response);

            Log::error('Gemini API request failed', [
                'model' => $model,
                'status' => $status,
                'attempt' => $attempt + 1,
                'message' => $errorMessage,
            ]);

            $mappedCode = $status === 429 ? 429 : 502;

            throw new RuntimeException(
                "Permintaan ke Gemini API gagal (HTTP {$status}): {$errorMessage}",
                $mappedCode,
            );
        }
    }

    /**
     * Ambil seluruh teks jawaban utama dari candidates[0].content.parts (melewati thought parts).
     *
     * @param  array<string, mixed>  $response
     */
    public function extractText(array $response): string
    {
        $parts = $response['candidates'][0]['content']['parts'] ?? [];

        if (! is_array($parts)) {
            return '';
        }

        $chunks = [];

        foreach ($parts as $part) {
            if (! is_array($part)) {
                continue;
            }

            if (($part['thought'] ?? false) === true) {
                continue;
            }

            if (isset($part['text']) && is_string($part['text'])) {
                $chunks[] = $part['text'];
            }
        }

        return trim(implode('', $chunks));
    }

    /**
     * Ambil daftar function call dari candidates[0].content.parts.
     *
     * @param  array<string, mixed>  $response
     * @return array<int, array{name: string, args: array<string, mixed>, id?: string, thought_signature?: string}>
     */
    public function extractFunctionCalls(array $response): array
    {
        $parts = $response['candidates'][0]['content']['parts'] ?? [];

        if (! is_array($parts)) {
            return [];
        }

        $calls = [];

        foreach ($parts as $part) {
            if (! is_array($part) || ! isset($part['functionCall']) || ! is_array($part['functionCall'])) {
                continue;
            }

            $call = $part['functionCall'];
            $name = $call['name'] ?? null;

            if (! is_string($name) || $name === '') {
                continue;
            }

            $entry = [
                'name' => $name,
                'args' => is_array($call['args'] ?? null) ? $call['args'] : [],
            ];

            if (isset($call['id']) && is_string($call['id']) && $call['id'] !== '') {
                $entry['id'] = $call['id'];
            }

            if (isset($part['thoughtSignature']) && is_string($part['thoughtSignature']) && $part['thoughtSignature'] !== '') {
                $entry['thought_signature'] = $part['thoughtSignature'];
            }

            $calls[] = $entry;
        }

        return $calls;
    }

    /**
     * Susun payload REST API Gemini termasuk dukungan systemInstruction, tools, dan responseSchema.
     *
     * @param  string|array<int, array<string, mixed>>  $contents
     * @param  array<string, mixed>  $options
     * @return array<string, mixed>
     */
    private function buildPayload(string|array $contents, array $options): array
    {
        $normalizedContents = is_string($contents)
            ? [['role' => 'user', 'parts' => [['text' => $contents]]]]
            : $contents;

        $payload = [
            'contents' => $normalizedContents,
        ];

        if (isset($options['systemInstruction'])) {
            $system = $options['systemInstruction'];
            if (is_string($system) && trim($system) !== '') {
                $payload['systemInstruction'] = [
                    'parts' => [['text' => $system]],
                ];
            } elseif (is_array($system) && $system !== []) {
                $payload['systemInstruction'] = $system;
            }
        }

        if (! empty($options['tools']) && is_array($options['tools'])) {
            $payload['tools'] = $this->normalizeTools($options['tools']);
        }

        if (! empty($options['toolConfig']) && is_array($options['toolConfig'])) {
            $payload['toolConfig'] = $options['toolConfig'];
        }

        if (! empty($options['safetySettings']) && is_array($options['safetySettings'])) {
            $payload['safetySettings'] = $options['safetySettings'];
        }

        $generationConfig = is_array($options['generationConfig'] ?? null)
            ? $options['generationConfig']
            : [];

        if (isset($options['responseMimeType']) && is_string($options['responseMimeType'])) {
            $generationConfig['responseMimeType'] = $options['responseMimeType'];
        }

        if (! empty($options['responseSchema']) && is_array($options['responseSchema'])) {
            $generationConfig['responseMimeType'] ??= 'application/json';
            $generationConfig['responseSchema'] = $options['responseSchema'];
        }

        if ($generationConfig !== []) {
            $payload['generationConfig'] = $generationConfig;
        }

        return $payload;
    }

    /**
     * Terima baik format resmi Gemini `[['functionDeclarations' => [...]]]`
     * maupun daftar flat function declaration `[ ['name' => '...', ...], ... ]`.
     *
     * @param  array<int, array<string, mixed>>  $tools
     * @return array<int, array<string, mixed>>
     */
    private function normalizeTools(array $tools): array
    {
        $first = reset($tools);

        if (is_array($first) && isset($first['name']) && ! isset($first['functionDeclarations'])) {
            return [['functionDeclarations' => array_values($tools)]];
        }

        return array_values($tools);
    }

    private function calculateBackoffMicroseconds(Response $response, int $attempt): int
    {
        $retryAfter = $response->header('Retry-After');

        if ($retryAfter !== '' && is_numeric($retryAfter)) {
            $seconds = min(self::MAX_BACKOFF_SECONDS, max(1, (int) ceil((float) $retryAfter)));

            return $seconds * 1_000_000;
        }

        $baseSeconds = min(self::MAX_BACKOFF_SECONDS, 2 ** $attempt);
        $jitterMicros = random_int(0, 250_000);

        return ($baseSeconds * 1_000_000) + $jitterMicros;
    }

    private function extractErrorMessage(Response $response): string
    {
        $body = $response->json();

        if (is_array($body) && isset($body['error']['message']) && is_string($body['error']['message'])) {
            return $this->sanitizeMessage($body['error']['message']);
        }

        $raw = trim($response->body());

        return $raw !== '' ? $this->sanitizeMessage(mb_substr($raw, 0, 240)) : 'Kesalahan tidak diketahui.';
    }

    private function sanitizeMessage(string $message): string
    {
        if ($this->apiKey === '') {
            return $message;
        }

        return str_replace($this->apiKey, '[REDACTED]', $message);
    }
}
