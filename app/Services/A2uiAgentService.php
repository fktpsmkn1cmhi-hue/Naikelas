<?php

declare(strict_types=1);

namespace App\Services;

use RuntimeException;

/**
 * Layanan Backend A2UI (Agent-to-User Interface) v1.0 untuk Naikelas.
 *
 * Menghasilkan daftar pesan protokol A2UI v1.0 (`createSurface`, `updateComponents`,
 * `updateDataModel`) menggunakan Basic Catalog v1.0 agar dirender secara aman oleh
 * `@a2ui/react` + `@a2ui/web_core` di frontend React.
 */
class A2uiAgentService
{
    public const PROTOCOL_VERSION = '1.0';

    public const BASIC_CATALOG_ID = 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json';

    public function __construct(
        private readonly GeminiService $gemini,
    ) {}

    /**
     * Hasilkan pesan A2UI v1.0 dari prompt pengguna.
     * Memakai Gemini jika tersedia & tidak dipaksa mode demo; fallback otomatis ke demo terstruktur.
     *
     * @return array{source: string, text: string, messages: array<int, array<string, mixed>>}
     */
    public function generateUi(string $prompt, string $surfaceId = 'naikelas_ai_surface', bool $forceDemo = false): array
    {
        $cleanSurfaceId = $this->sanitizeIdentifier($surfaceId, 'naikelas_ai_surface');

        if (! $forceDemo && $this->gemini->isConfigured()) {
            try {
                return $this->generateWithGemini($prompt, $cleanSurfaceId);
            } catch (RuntimeException) {
                // Fallback halus ke template A2UI v1.0 agar UI tetap interaktif saat kuota/jaringan bermasalah
            }
        }

        return $this->buildDemoUi($prompt, $cleanSurfaceId);
    }

    /**
     * Proses aksi interaktif dari renderer A2UI (`action.event`) dan kembalikan update UI v1.0.
     *
     * @param  array<string, mixed>  $context
     * @return array{text: string, messages: array<int, array<string, mixed>>}
     */
    public function handleAction(string $surfaceId, string $actionName, array $context = []): array
    {
        $cleanSurfaceId = $this->sanitizeIdentifier($surfaceId, 'naikelas_ai_surface');

        return match ($actionName) {
            'approve_plan' => [
                'text' => 'Rencana belajar disetujui! Progres telah diperbarui di permukaan A2UI.',
                'messages' => [
                    [
                        'version' => self::PROTOCOL_VERSION,
                        'updateDataModel' => [
                            'surfaceId' => $cleanSurfaceId,
                            'path' => '/',
                            'value' => [
                                'statusText' => 'Status: Disetujui (SETUJU) — siap mulai Level 1!',
                                'badgeText' => 'Disetujui oleh pengguna',
                            ],
                        ],
                    ],
                ],
            ],
            'request_revision' => [
                'text' => 'Permintaan revisi dicatat. Koko menyesuaikan jadwal menjadi lebih ringan.',
                'messages' => [
                    [
                        'version' => self::PROTOCOL_VERSION,
                        'updateDataModel' => [
                            'surfaceId' => $cleanSurfaceId,
                            'path' => '/',
                            'value' => [
                                'statusText' => 'Status: Revisi diterapkan — jadwal diubah ke 5 jam/minggu (lebih santai).',
                                'badgeText' => 'Menunggu cap SETUJU',
                            ],
                        ],
                    ],
                ],
            ],
            'submit_goal' => [
                'text' => 'Target belajarmu berhasil disimpan lewat form A2UI.',
                'messages' => [
                    [
                        'version' => self::PROTOCOL_VERSION,
                        'updateDataModel' => [
                            'surfaceId' => $cleanSurfaceId,
                            'path' => '/',
                            'value' => [
                                'statusText' => 'Tersimpan! Target: '.trim((string) ($context['goal'] ?? 'Junior Developer')).' (siap disusun menjadi 5 level).',
                            ],
                        ],
                    ],
                ],
            ],
            default => [
                'text' => "Aksi '{$actionName}' diterima oleh backend Naikelas.",
                'messages' => [
                    [
                        'version' => self::PROTOCOL_VERSION,
                        'updateDataModel' => [
                            'surfaceId' => $cleanSurfaceId,
                            'path' => '/',
                            'value' => [
                                'statusText' => "Aksi terakhir: {$actionName} (berhasil diproses server).",
                            ],
                        ],
                    ],
                ],
            ],
        };
    }

    /**
     * Panggil Gemini API dengan instruksi protokol A2UI v1.0 ketat (JSON output).
     *
     * @return array{source: string, text: string, messages: array<int, array<string, mixed>>}
     */
    private function generateWithGemini(string $prompt, string $surfaceId): array
    {
        $catalogId = self::BASIC_CATALOG_ID;
        $systemPrompt = <<<PROMPT
Kamu adalah agen AI Naikelas yang menghasilkan UI interaktif menggunakan protokol A2UI v1.0.
Kembalikan HANYA JSON valid dengan struktur:
{
  "text": "ringkasan singkat bahasa Indonesia",
  "messages": [
    { "version": "1.0", "createSurface": { "surfaceId": "{$surfaceId}", "catalogId": "{$catalogId}" } },
    { "version": "1.0", "updateComponents": { "surfaceId": "{$surfaceId}", "components": [ ... ] } },
    { "version": "1.0", "updateDataModel": { "surfaceId": "{$surfaceId}", "path": "/", "value": { ... } } }
  ]
}

ATURAN WAJIB A2UI v1.0:
1. Semua component id HARUS berupa identifier UAX #31 valid (gunakan snake_case atau camelCase, DILARANG memakai tanda hubung "-").
2. Harus ada komponen root dengan id "root".
3. Komponen Basic Catalog v1.0 yang diizinkan:
   - Card: { id, component: "Card", child: "id_anak" }
   - Column: { id, component: "Column", children: ["id1", "id2"] }
   - Row: { id, component: "Row", children: ["id1", "id2"] }
   - Text: { id, component: "Text", text: "teks" atau { "@path": "/kunci" }, variant?: "body"|"caption" }
   - TextField: { id, component: "TextField", label: "Label", value: { "@path": "/kunci" }, placeholder?: "..." }
   - CheckBox: { id, component: "CheckBox", label: "Label", value: { "@path": "/kunci" } }
   - Button: { id, component: "Button", child: "id_text_label", variant?: "primary"|"borderless", action: { event: { name: "approve_plan"|"request_revision"|"submit_goal", context?: { ... } } } }
4. Pastikan semua ID anak yang direferensikan oleh `child` atau `children` benar-benar didefinisikan di array `components`.
5. Gunakan bahasa Indonesia yang ramah untuk siswa SMK/SMA dan fresh graduate.
PROMPT;

        $response = $this->gemini->generate($prompt, [
            'systemInstruction' => $systemPrompt,
            'responseMimeType' => 'application/json',
            'generationConfig' => [
                'temperature' => 0.3,
                'maxOutputTokens' => 1600,
            ],
        ]);

        $raw = $this->gemini->extractText($response);
        $decoded = json_decode($raw, true);

        if (! is_array($decoded) || ! isset($decoded['messages']) || ! is_array($decoded['messages'])) {
            throw new RuntimeException('Respons Gemini bukan payload A2UI v1.0 yang valid.');
        }

        return [
            'source' => 'gemini',
            'text' => is_string($decoded['text'] ?? null) ? $decoded['text'] : 'UI interaktif A2UI berhasil dibuat oleh Gemini.',
            'messages' => array_values($decoded['messages']),
        ];
    }

    /**
     * Template A2UI v1.0 deterministik yang 100% lolos validasi MessageProcessor v1.0.
     *
     * @return array{source: string, text: string, messages: array<int, array<string, mixed>>}
     */
    private function buildDemoUi(string $prompt, string $surfaceId): array
    {
        $lower = mb_strtolower($prompt);

        // Skenario 1: Form target belajar interaktif (two-way data binding + action context)
        if (str_contains($lower, 'form') || str_contains($lower, 'target') || str_contains($lower, 'survei')) {
            return [
                'source' => 'demo',
                'text' => 'Berikut formulir target belajar interaktif yang dirender oleh A2UI v1.0.',
                'messages' => [
                    [
                        'version' => self::PROTOCOL_VERSION,
                        'createSurface' => [
                            'surfaceId' => $surfaceId,
                            'catalogId' => self::BASIC_CATALOG_ID,
                        ],
                    ],
                    [
                        'version' => self::PROTOCOL_VERSION,
                        'updateComponents' => [
                            'surfaceId' => $surfaceId,
                            'components' => [
                                ['id' => 'root', 'component' => 'Card', 'child' => 'form_col'],
                                ['id' => 'form_col', 'component' => 'Column', 'children' => ['heading', 'desc', 'goal_input', 'ready_check', 'submit_btn', 'status_msg']],
                                ['id' => 'heading', 'component' => 'Text', 'text' => 'Tetapkan Target Kariermu', 'variant' => 'body'],
                                ['id' => 'desc', 'component' => 'Text', 'text' => 'Isi posisi kerja yang ingin kamu capai. Data langsung terikat ke data model A2UI.'],
                                ['id' => 'goal_input', 'component' => 'TextField', 'label' => 'Target Posisi Kerja', 'placeholder' => 'Contoh: Junior Front-End Developer', 'value' => ['@path' => '/goal']],
                                ['id' => 'ready_check', 'component' => 'CheckBox', 'label' => 'Siap belajar rutin minimal 15 menit per hari', 'value' => ['@path' => '/ready']],
                                [
                                    'id' => 'submit_btn',
                                    'component' => 'Button',
                                    'child' => 'submit_label',
                                    'variant' => 'primary',
                                    'action' => [
                                        'event' => [
                                            'name' => 'submit_goal',
                                            'context' => [
                                                'goal' => ['@path' => '/goal'],
                                                'ready' => ['@path' => '/ready'],
                                            ],
                                        ],
                                    ],
                                ],
                                ['id' => 'submit_label', 'component' => 'Text', 'text' => 'Simpan Target ke Agen'],
                                ['id' => 'status_msg', 'component' => 'Text', 'text' => ['@path' => '/statusText'], 'variant' => 'caption'],
                            ],
                        ],
                    ],
                    [
                        'version' => self::PROTOCOL_VERSION,
                        'updateDataModel' => [
                            'surfaceId' => $surfaceId,
                            'path' => '/',
                            'value' => [
                                'goal' => 'Junior Web Developer',
                                'ready' => true,
                                'statusText' => 'Belum dikirim. Coba ubah teks di atas lalu klik Simpan Target.',
                            ],
                        ],
                    ],
                ],
            ];
        }

        // Skenario default: Kartu Persetujuan Roadmap (Human-in-the-Loop SETUJU / REVISI)
        return [
            'source' => 'demo',
            'text' => 'Koko menyiapkan kartu persetujuan roadmap interaktif lewat protokol A2UI v1.0.',
            'messages' => [
                [
                    'version' => self::PROTOCOL_VERSION,
                    'createSurface' => [
                        'surfaceId' => $surfaceId,
                        'catalogId' => self::BASIC_CATALOG_ID,
                    ],
                ],
                [
                    'version' => self::PROTOCOL_VERSION,
                    'updateComponents' => [
                        'surfaceId' => $surfaceId,
                        'components' => [
                            ['id' => 'root', 'component' => 'Card', 'child' => 'main_col'],
                            ['id' => 'main_col', 'component' => 'Column', 'children' => ['title', 'subtitle', 'summary_text', 'action_row', 'status_text']],
                            ['id' => 'title', 'component' => 'Text', 'text' => ['@path' => '/title'], 'variant' => 'body'],
                            ['id' => 'subtitle', 'component' => 'Text', 'text' => ['@path' => '/badgeText'], 'variant' => 'caption'],
                            ['id' => 'summary_text', 'component' => 'Text', 'text' => ['@path' => '/summary']],
                            ['id' => 'action_row', 'component' => 'Row', 'children' => ['approve_btn', 'revise_btn']],
                            [
                                'id' => 'approve_btn',
                                'component' => 'Button',
                                'child' => 'approve_label',
                                'variant' => 'primary',
                                'action' => [
                                    'event' => [
                                        'name' => 'approve_plan',
                                        'context' => [
                                            'track' => ['@path' => '/title'],
                                        ],
                                    ],
                                ],
                            ],
                            ['id' => 'approve_label', 'component' => 'Text', 'text' => 'Setuju & Mulai Level 1'],
                            [
                                'id' => 'revise_btn',
                                'component' => 'Button',
                                'child' => 'revise_label',
                                'action' => [
                                    'event' => [
                                        'name' => 'request_revision',
                                        'context' => [
                                            'track' => ['@path' => '/title'],
                                        ],
                                    ],
                                ],
                            ],
                            ['id' => 'revise_label', 'component' => 'Text', 'text' => 'Minta Jadwal Lebih Santai'],
                            ['id' => 'status_text', 'component' => 'Text', 'text' => ['@path' => '/statusText'], 'variant' => 'caption'],
                        ],
                    ],
                ],
                [
                    'version' => self::PROTOCOL_VERSION,
                    'updateDataModel' => [
                        'surfaceId' => $surfaceId,
                        'path' => '/',
                        'value' => [
                            'title' => 'Draf Roadmap 5 Level: Web & Aplikasi Digital',
                            'badgeText' => 'Disarankan oleh Koko AI — Menunggu keputusanmu',
                            'summary' => 'Estimasi 10 minggu (6-10 jam/minggu): Level 1 HTML/CSS, Level 2 Layout Responsif, Level 3 JavaScript Dasar, Level 4 React & Git, Level 5 Uji Kesiapan & Interview.',
                            'statusText' => 'Status: Menunggu keputusan (klik Setuju atau Minta Jadwal Lebih Santai).',
                        ],
                    ],
                ],
            ],
        ];
    }

    private function sanitizeIdentifier(string $value, string $fallback): string
    {
        $clean = preg_replace('/[^A-Za-z0-9_]/', '_', trim($value)) ?? '';
        if ($clean === '' || preg_match('/^[0-9]/', $clean) === 1) {
            return $fallback;
        }

        return $clean;
    }
}
