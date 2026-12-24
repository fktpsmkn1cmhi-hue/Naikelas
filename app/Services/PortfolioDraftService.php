<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Validator;
use RuntimeException;

class PortfolioDraftService
{
    public function __construct(
        private readonly GeminiService $gemini,
    ) {}

    /**
     * Meminta draf portofolio HANYA berupa `skills` dan `projects` dalam format JSON terstruktur
     * menggunakan `responseSchema`, lalu memvalidasinya ketat lewat Laravel Validator.
     *
     * Biodata (nama, email, HP) TIDAK pernah diminta ke AI — selalu diambil oleh PHP dari database.
     *
     * @param  array{
     *     target_role?: string,
     *     track_name?: string,
     *     focus_note?: string,
     *     known_skills?: array<int, string>,
     *     real_projects?: array<int, array<string, mixed>>,
     * }  $context
     * @return array{
     *     skills: array<int, string>,
     *     projects: array<int, array{title: string, role: string, summary: string, tools: array<int, string>, artifact_url: string}>
     * }
     */
    public function generateDraft(array $context): array
    {
        $targetRole = trim((string) ($context['target_role'] ?? 'Talenta Siap Kerja'));
        $trackName = trim((string) ($context['track_name'] ?? 'Umum'));
        $focusNote = trim((string) ($context['focus_note'] ?? ''));
        $knownSkills = array_values(array_filter(
            is_array($context['known_skills'] ?? null) ? $context['known_skills'] : [],
            static fn ($s): bool => is_string($s) && trim($s) !== '',
        ));
        $realProjects = is_array($context['real_projects'] ?? null) ? $context['real_projects'] : [];

        $schema = [
            'type' => 'OBJECT',
            'properties' => [
                'skills' => [
                    'type' => 'ARRAY',
                    'description' => 'Daftar maksimal 10 skill relevan berdasarkan data nyata pengguna.',
                    'items' => ['type' => 'STRING'],
                ],
                'projects' => [
                    'type' => 'ARRAY',
                    'description' => 'Daftar projek berdasarkan projek nyata pengguna di database.',
                    'items' => [
                        'type' => 'OBJECT',
                        'properties' => [
                            'title' => ['type' => 'STRING'],
                            'role' => ['type' => 'STRING'],
                            'summary' => ['type' => 'STRING'],
                            'tools' => [
                                'type' => 'ARRAY',
                                'items' => ['type' => 'STRING'],
                            ],
                            'artifact_url' => ['type' => 'STRING'],
                        ],
                        'required' => ['title', 'role', 'summary', 'tools', 'artifact_url'],
                    ],
                ],
            ],
            'required' => ['skills', 'projects'],
        ];

        $prompt = "Susun draf JSON portofolio (HANYA field skills dan projects) untuk target posisi \"{$targetRole}\" di bidang \"{$trackName}\".\n"
            ."ATURAN ANTI-HALUSINASI:\n"
            ."- JANGAN menyertakan biodata (nama, email, HP).\n"
            ."- Gunakan HANYA skill nyata berikut (boleh dirapikan bahasanya): ".json_encode($knownSkills, JSON_UNESCAPED_UNICODE)."\n"
            ."- Gunakan HANYA projek nyata pengguna berikut (jangan menambah projek fiktif; jika kosong, kembalikan array projects kosong []): "
            .json_encode($realProjects, JSON_UNESCAPED_UNICODE)."\n"
            .($focusNote !== '' ? "Catatan fokus pengguna: {$focusNote}\n" : '');

        $response = $this->gemini->generate($prompt, [
            'systemInstruction' => 'Kamu adalah penyusun draf portofolio profesional dalam bahasa Indonesia. Kembalikan hanya JSON valid sesuai responseSchema tanpa mengarang data.',
            'responseSchema' => $schema,
            'responseMimeType' => 'application/json',
            'generationConfig' => [
                'temperature' => 0.2,
            ],
        ]);

        $rawJson = $this->gemini->extractText($response);
        $decoded = json_decode($rawJson, true);

        if (! is_array($decoded)) {
            throw new RuntimeException('Output JSON draf portofolio dari Gemini tidak dapat diparsing.', 502);
        }

        return $this->validateDraft($decoded);
    }

    /**
     * Validasi ketat struktur JSON `{ skills, projects }` menggunakan Laravel Validator.
     *
     * @param  array<string, mixed>  $data
     * @return array{
     *     skills: array<int, string>,
     *     projects: array<int, array{title: string, role: string, summary: string, tools: array<int, string>, artifact_url: string}>
     * }
     */
    public function validateDraft(array $data): array
    {
        $validator = Validator::make($data, [
            'skills' => ['required', 'array', 'max:15'],
            'skills.*' => ['required', 'string', 'max:100'],
            'projects' => ['present', 'array', 'max:10'],
            'projects.*.title' => ['required', 'string', 'max:180'],
            'projects.*.role' => ['required', 'string', 'max:120'],
            'projects.*.summary' => ['required', 'string', 'max:800'],
            'projects.*.tools' => ['present', 'array', 'max:10'],
            'projects.*.tools.*' => ['required', 'string', 'max:80'],
            'projects.*.artifact_url' => ['present', 'string', 'max:500'],
        ]);

        if ($validator->fails()) {
            throw new RuntimeException(
                'Validasi JSON draf portofolio gagal: '.$validator->errors()->first(),
                422,
            );
        }

        /** @var array{skills: array<int, string>, projects: array<int, array{title: string, role: string, summary: string, tools: array<int, string>, artifact_url: string}>} $validated */
        $validated = $validator->validated();

        return $validated;
    }
}
