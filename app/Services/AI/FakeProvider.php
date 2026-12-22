<?php

namespace App\Services\AI;

class FakeProvider
{
    /**
     * @param  array<string, mixed>  $context
     * @return array<string, mixed>
     */
    public function chat(string $prompt, array $context = []): array
    {
        return [
            'provider' => 'fake',
            'prompt' => $prompt,
            'context' => $context,
            'response' => $this->generateResponse($prompt, $context),
        ];
    }

    /**
     * @param  array<string, mixed>  $context
     * @return array<string, mixed>
     */
    private function generateResponse(string $prompt, array $context): array
    {
        $trackName = $context['trackName'] ?? 'Web & Aplikasi Digital';
        $targetRole = $context['targetRole'] ?? 'Junior Web Developer';

        return [
            'summary' => "Hasil analisis untuk posisi {$targetRole} di bidang {$trackName}.",
            'trackName' => $trackName,
            'targetRole' => $targetRole,
        ];
    }
}
