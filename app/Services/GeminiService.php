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
    private const MAX_RETRIES = 3;

    private const CONNECT_TIMEOUT_SECONDS = 10;

    private const DEFAULT_TIMEOUT_SECONDS = 90;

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
        $this->timeout = max(self::DEFAULT_TIMEOUT_SECONDS, (int) config('services.gemini.timeout', self::DEFAULT_TIMEOUT_SECONDS));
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
            throw new RuntimeException('Layanan AI belum dikonfigurasi di server.', 503);
        }

        $model = trim((string) ($options['model'] ?? $this->model));
        if ($model === '') {
            throw new RuntimeException('Model AI belum dikonfigurasi di server.', 500);
        }

        if (function_exists('set_time_limit')) {
            @set_time_limit(180);
        }

        $payload = $this->buildPayload($contents, $options, $model);
        $url = "{$this->baseUrl}/models/{$model}:generateContent";
        $maxRetries = min(self::MAX_RETRIES, max(0, (int) ($options['maxRetries'] ?? self::MAX_RETRIES)));

        for ($attempt = 0; $attempt <= $maxRetries; $attempt++) {
            try {
                // Guzzle 7 menggunakan force_ip_resolve='v4' (setara CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4)
                $response = Http::withOptions(['force_ip_resolve' => 'v4'])
                    ->connectTimeout(self::CONNECT_TIMEOUT_SECONDS)
                    ->timeout($this->timeout)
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
                    'max_retries' => $maxRetries,
                    'message' => $this->sanitizeMessage($e->getMessage()),
                ]);

                if ($attempt < $maxRetries) {
                    sleep(min(self::MAX_BACKOFF_SECONDS, 2 ** ($attempt + 1)));

                    continue;
                }

                throw new RuntimeException('AI sedang sibuk, coba lagi.', 504, $e);
            }

            if ($response->successful()) {
                $data = $response->json();

                if (! is_array($data)) {
                    Log::error('Gemini API returned non-JSON payload', [
                        'model' => $model,
                        'status' => $response->status(),
                    ]);

                    throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
                }

                return $data;
            }

            $status = $response->status();
            $errorDetail = $this->extractErrorMessage($response);
            $isRetryable = $status === 429 || $status >= 500;

            if ($isRetryable && $attempt < $maxRetries) {
                $delayMicros = $this->calculateBackoffMicroseconds($response, $attempt);
                Log::warning('Gemini API transient error, retrying', [
                    'model' => $model,
                    'status' => $status,
                    'attempt' => $attempt + 1,
                    'max_retries' => $maxRetries,
                    'delay_ms' => (int) round($delayMicros / 1000),
                    'message' => $errorDetail,
                ]);

                usleep($delayMicros);

                continue;
            }

            Log::error('Gemini API request failed', [
                'model' => $model,
                'status' => $status,
                'attempt' => $attempt + 1,
                'message' => $errorDetail,
            ]);

            $mappedCode = $status === 429 ? 429 : ($status >= 500 ? 503 : 502);

            throw new RuntimeException('AI sedang sibuk, coba lagi.', $mappedCode);
        }

        throw new RuntimeException('AI sedang sibuk, coba lagi.', 503);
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
     * @param  string|array<int, array<string, mixed>>  $contents
     * @param  array<string, mixed>  $options
     * @return array<string, mixed>
     */
    private function buildPayload(string|array $contents, array $options, string $model): array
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

        // Percepat respons model thinking (mis. gemini-4-hydrogen) dengan thinkingLevel = "low"
        if (! str_contains(strtolower($model), 'tts') && ! isset($generationConfig['thinkingConfig'])) {
            $generationConfig['thinkingConfig'] = [
                'thinkingLevel' => 'low',
            ];
        }

        if (! isset($generationConfig['maxOutputTokens'])) {
            $generationConfig['maxOutputTokens'] = 2048;
        }

        if (isset($options['responseMimeType']) && is_string($options['responseMimeType'])) {
            $generationConfig['responseMimeType'] = $options['responseMimeType'];
        }

        if (! empty($options['responseSchema']) && is_array($options['responseSchema'])) {
            $generationConfig['responseMimeType'] ??= 'application/json';
            $generationConfig['responseSchema'] = $options['responseSchema'];
        }

        $payload['generationConfig'] = $generationConfig;

        return $payload;
    }

    /**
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
            $seconds = min(self::MAX_BACKOFF_SECONDS, max(2, (int) ceil((float) $retryAfter)));

            return $seconds * 1_000_000;
        }

        $baseSeconds = min(self::MAX_BACKOFF_SECONDS, 2 ** ($attempt + 1));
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
