<?php

declare(strict_types=1);

namespace App\Services\VideoMaterial;

use App\Models\RoadmapLevel;
use App\Models\RoadmapLevelSegment;
use App\Services\ModuleContentResolver;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

/**
 * Menghasilkan naskah pembelajaran video detail (>= 3 menit) untuk 1 level roadmap
 * dari isi bab & subbab modul Word admin (via ModuleContentResolver) menggunakan Gemini.
 *
 * Aturan visual & hemat kuota:
 * - 1 gambar FLUX utama per bab (visual_type = "chapter_image").
 * - Segmen lanjutan di bab yang sama memakai ulang gambar bab ("reuse_chapter_image").
 * - Gambar tambahan ("extra_image") HANYA untuk analogi/perumpamaan wajib divisualisasikan (maks 1/bab).
 * - Contoh kode diambil langsung dari teks modul ("code" + code_snippet + code_language), TIDAK dibuat FLUX.
 */
class LevelLessonGeneratorService
{
    private const MAX_RETRIES = 2;

    /**
     * @return array{
     *   segmen: array<int, array{
     *     bab_ke: int,
     *     judul: string,
     *     teks_layar: string,
     *     naskah_narasi: string,
     *     ekspresi: string,
     *     tipe_visual: string,
     *     deskripsi_ilustrasi: string,
     *     contoh_kode: string|null,
     *     bahasa_kode: string|null
     *   }>
     * }
     */
    public function generateSegments(RoadmapLevel $level): array
    {
        $apiKey = trim((string) config('services.gemini_materi.api_key', ''));
        $primaryModel = trim((string) config(
            'services.gemini_lesson.model',
            config('services.gemini_materi.model', 'gemini-3.5-flash-lite')
        ));
        $fallbackModel = trim((string) config('services.gemini_lesson.fallback_model', '')) ?: $primaryModel;
        $timeout = max(90, (int) config('services.gemini_materi.timeout', 90));
        $baseUrl = rtrim((string) config('services.gemini_materi.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        if ($apiKey === '') {
            Log::error('GEMINI_API_MATERI_KEY belum diisi di .env.');
            throw new RuntimeException('Layanan AI belum dikonfigurasi di server.', 503);
        }

        $roadmap = $level->roadmap;
        $skills = is_array($level->target_skills) ? implode(', ', $level->target_skills) : '';

        // Ambil isi lengkap bab & subbab modul Word terbit dari admin
        $resolved = app(ModuleContentResolver::class)->chaptersForRoadmapLevel($level);
        $chapters = $resolved['chapters'];
        $chapterCount = count($chapters);

        $moduleChaptersText = '';
        if ($chapterCount > 0) {
            $perChapterLimit = (int) floor(12000 / max(1, $chapterCount));
            $joined = collect($chapters)
                ->values()
                ->map(function (array $ch, int $idx) use ($perChapterLimit): string {
                    $num = $idx + 1;
                    $body = mb_substr(trim((string) $ch['content']), 0, $perChapterLimit);

                    return "=== BAB {$num}: {$ch['title']} ===\n{$body}";
                })
                ->implode("\n\n");

            $moduleChaptersText = "\nSUMBER MODUL RESMI ADMIN ({$resolved['module_name']}, total {$chapterCount} bab):\n{$joined}";
        }

        $systemPrompt = <<<'PROMPT'
Kamu adalah Sky, guru AI di Naikelas yang mengajar isi modul secara DETAIL, runtut, ramah, dan mudah dipahami siswa SMK/SMA & fresh graduate.

ATURAN MATERI (WAJIB):
1. Bahas SEMUA poin penting di setiap bab & subbab dari SUMBER MODUL RESMI ADMIN, lengkap dengan ALASAN (kenapa penting/cara kerjanya) dan CONTOH NYATA yang ada di modul.
2. JANGAN cuma memberi garis besar singkat! Target total narasi seluruh segmen MINIMAL 480 kata Bahasa Indonesia (durasi alami minimal 3 menit saat dibacakan TTS; kalau modulnya panjang dan detail, boleh lebih dari 10 menit agar tidak ada bab/subbab penting yang terpotong).
3. JANGAN memperpanjang durasi dengan basa-basi berulang atau mengarang topik di luar isi modul.
4. Bagi menjadi 8 sampai 28 segmen terstruktur mengikuti urutan bab & subbab modul. Setiap segmen berisi 4–6 kalimat narasi yang mengalir alami seperti guru mengajar.

ATURAN VISUAL & HEMAT KUOTA FLUX (WAJIB):
- "bab_ke": nomor bab (1, 2, 3, ...) sesuai bab yang sedang dibahas.
- "tipe_visual" HANYA boleh salah satu dari:
  1. "chapter_image" -> TEPAT 1 kali di segmen pembuka tiap bab (1 video 3 bab = 3 gambar FLUX utama). Wajib isi "deskripsi_ilustrasi" (bahasa Inggris, "16-bit pixel art, warm ivory office palette, no text, no letters, no logos").
  2. "reuse_chapter_image" -> dipakai untuk segmen lanjutan di bab yang sama (tidak membuat gambar baru, "deskripsi_ilustrasi" boleh kosong "").
  3. "extra_image" -> HANYA jika segmen menjelaskan perumpamaan/analogi visual konkret yang wajib digambar (misalnya analogi kereta jatuh). Maksimal 1 kali per bab! Wajib isi "deskripsi_ilustrasi".
  4. "code" -> WAJIB dipakai jika segmen membahas contoh kode/perintah dari teks modul! Salin potongan kode asli dari modul ke "contoh_kode" (rapi dengan baris baru \n), isi "bahasa_kode" (mis. html, css, javascript, php, python, sql, bash, text), dan KOSONGKAN "deskripsi_ilustrasi" (""). JANGAN pernah menyuruh FLUX menggambar kode!

ATURAN OUTPUT KERAS:
- Balas HANYA JSON valid tanpa markdown ```json dan tanpa teks di luar JSON.
- Skema wajib:
{
  "segmen": [
    {
      "bab_ke": 1,
      "judul": "Judul segmen / subbab (3-9 kata)",
      "teks_layar": "Ringkasan poin penting di papan tulis (2-4 poin singkat).",
      "naskah_narasi": "4-6 kalimat penjelasan guru yang detail, disertai alasan dan contoh dari modul.",
      "ekspresi": "senang|menjelaskan|berpikir|menyemangati|netral",
      "tipe_visual": "chapter_image|reuse_chapter_image|extra_image|code",
      "deskripsi_ilustrasi": "English prompt 16-bit pixel art, no text, no logos (atau kosong jika reuse_chapter_image / code)",
      "contoh_kode": null,
      "bahasa_kode": null
    }
  ]
}
Segmen 1 ekspresi "senang", segmen terakhir ekspresi "menyemangati".
PROMPT;

        $userPrompt = sprintf(
            "Bidang: %s | Target karier: %s | Level %d: %s | Target skill: %s%s\n\nBuat naskah video detail (minimal 480 kata / minimal 3 menit, bahas tuntas semua subbab modul) dalam JSON valid sekarang.",
            $roadmap?->track_name ?? 'Karier Digital',
            $roadmap?->career_goal ?? 'Siap Kerja',
            $level->level,
            $level->title,
            $skills,
            $moduleChaptersText
        );

        $models = [$primaryModel, $fallbackModel, $fallbackModel];
        $maxOutputTokens = 7168;

        for ($attempt = 0; $attempt <= self::MAX_RETRIES; $attempt++) {
            $activeModel = $models[$attempt] ?? $primaryModel;
            $endpoint = "{$baseUrl}/models/{$activeModel}:generateContent";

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
                Log::warning('Gemini Materi connection error (level lesson)', [
                    'level_id' => $level->id,
                    'model' => $activeModel,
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

            Log::info('Gemini Materi raw response (level lesson detail)', [
                'level_id' => $level->id,
                'model' => $activeModel,
                'attempt' => $attempt + 1,
                'chapter_count' => $chapterCount,
                'status' => $status,
                'finish_reason' => $finishReason,
                'content_len' => strlen($content),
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
                Log::error('Gemini Materi failed (level lesson)', [
                    'level_id' => $level->id,
                    'status' => $status,
                    'detail' => str_replace($apiKey, '[REDACTED]', mb_substr($response->body(), 0, 240)),
                ]);
                throw new RuntimeException('AI sedang sibuk, coba lagi.', 502);
            }

            if (strtoupper($finishReason) === 'MAX_TOKENS' && $attempt < self::MAX_RETRIES) {
                $maxOutputTokens = min(8192, (int) round($maxOutputTokens * 1.4));

                continue;
            }

            try {
                $allowShort = $attempt >= self::MAX_RETRIES;

                return $this->parseAndValidate($content, max(1, $chapterCount), $allowShort);
            } catch (RuntimeException $e) {
                Log::warning('Gemini Materi JSON invalid (level lesson)', [
                    'level_id' => $level->id,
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
     * Validasi JSON & tegakkan aturan hemat FLUX di sisi kode PHP:
     * - 1 chapter_image utama per bab
     * - Maksimal 1 extra_image per bab (hanya analogi)
     * - Segmen kode tidak pernah memiliki prompt gambar FLUX
     *
     * @return array{
     *   segmen: array<int, array{
     *     bab_ke: int,
     *     judul: string,
     *     teks_layar: string,
     *     naskah_narasi: string,
     *     ekspresi: string,
     *     tipe_visual: string,
     *     deskripsi_ilustrasi: string,
     *     contoh_kode: string|null,
     *     bahasa_kode: string|null
     *   }>
     * }
     */
    private function parseAndValidate(string $raw, int $maxChapter, bool $allowShort = false): array
    {
        $cleaned = trim($raw);
        if (preg_match('/```(?:json)?\s*(.*?)\s*```/is', $cleaned, $m) === 1) {
            $cleaned = trim($m[1]);
        }
        $first = strpos($cleaned, '{');
        $last = strrpos($cleaned, '}');
        if ($first !== false && $last !== false && $last > $first) {
            $cleaned = substr($cleaned, $first, $last - $first + 1);
        }
        $cleaned = (string) preg_replace('/,\s*([}\]])/', '$1', $cleaned);

        $decoded = json_decode($cleaned, true);
        if (! is_array($decoded) || ! isset($decoded['segmen']) || ! is_array($decoded['segmen'])) {
            throw new RuntimeException('JSON materi tidak valid: '.json_last_error_msg(), 422);
        }

        $chapterHasMainImage = [];
        $chapterExtraImageCount = [];
        $normalized = [];

        foreach ($decoded['segmen'] as $seg) {
            if (! is_array($seg)) {
                continue;
            }

            $babKe = max(1, min($maxChapter, (int) ($seg['bab_ke'] ?? 1)));
            $exp = mb_strtolower(trim((string) ($seg['ekspresi'] ?? 'menjelaskan')));
            if (! in_array($exp, RoadmapLevelSegment::ALLOWED_EXPRESSIONS, true)) {
                $exp = 'menjelaskan';
            }

            $codeSnippet = isset($seg['contoh_kode']) && is_string($seg['contoh_kode'])
                ? trim($seg['contoh_kode'])
                : '';
            $codeLang = isset($seg['bahasa_kode']) && is_string($seg['bahasa_kode'])
                ? trim($seg['bahasa_kode'])
                : '';

            $rawVisual = mb_strtolower(trim((string) ($seg['tipe_visual'] ?? '')));
            $prompt = trim((string) ($seg['deskripsi_ilustrasi'] ?? ''));

            if ($rawVisual === RoadmapLevelSegment::VISUAL_CODE && $codeSnippet !== '') {
                $visualType = RoadmapLevelSegment::VISUAL_CODE;
                $prompt = '';
                $codeLang = $codeLang !== '' ? $codeLang : 'text';
            } else {
                $codeSnippet = '';
                $codeLang = '';

                if (! ($chapterHasMainImage[$babKe] ?? false)) {
                    // Segmen non-kode pertama di tiap bab wajib jadi 1 gambar utama bab
                    $visualType = RoadmapLevelSegment::VISUAL_CHAPTER_IMAGE;
                    $chapterHasMainImage[$babKe] = true;
                } elseif (
                    $rawVisual === RoadmapLevelSegment::VISUAL_EXTRA_IMAGE
                    && $prompt !== ''
                    && ($chapterExtraImageCount[$babKe] ?? 0) < 1
                ) {
                    // Izinkan maksimal 1 gambar analogi tambahan per bab
                    $visualType = RoadmapLevelSegment::VISUAL_EXTRA_IMAGE;
                    $chapterExtraImageCount[$babKe] = ($chapterExtraImageCount[$babKe] ?? 0) + 1;
                } else {
                    // Segmen lain di bab yang sama cukup pakai ulang gambar utama bab (hemat FLUX)
                    $visualType = RoadmapLevelSegment::VISUAL_REUSE_CHAPTER_IMAGE;
                    $prompt = '';
                }

                if (in_array($visualType, [RoadmapLevelSegment::VISUAL_CHAPTER_IMAGE, RoadmapLevelSegment::VISUAL_EXTRA_IMAGE], true)) {
                    if ($prompt === '') {
                        $prompt = 'cozy sunlit study desk illustrating '.trim((string) ($seg['judul'] ?? 'learning concept'));
                    }
                    if (! str_contains(mb_strtolower($prompt), 'pixel art')) {
                        $prompt .= ', 16-bit pixel art, warm ivory office palette, no text, no letters, no logos';
                    }
                }
            }

            $normalized[] = [
                'bab_ke' => $babKe,
                'judul' => trim((string) ($seg['judul'] ?? '')),
                'teks_layar' => trim((string) ($seg['teks_layar'] ?? '')),
                'naskah_narasi' => trim((string) ($seg['naskah_narasi'] ?? '')),
                'ekspresi' => $exp,
                'tipe_visual' => $visualType,
                'deskripsi_ilustrasi' => $prompt,
                'contoh_kode' => $codeSnippet !== '' ? $codeSnippet : null,
                'bahasa_kode' => $codeLang !== '' ? $codeLang : null,
            ];
        }

        // Penjaga durasi minimal ~3 menit (>= 400 kata); tidak memotong bab jika modul memang panjang (> 10 menit)
        $minWordsFloor = 400;
        $totalWords = 0;

        foreach ($normalized as $segItem) {
            $totalWords += count(preg_split('/\s+/u', trim($segItem['naskah_narasi']), -1, PREG_SPLIT_NO_EMPTY) ?: []);
        }

        if (! $allowShort && $totalWords < $minWordsFloor) {
            throw new RuntimeException(
                "Total narasi terlalu pendek ({$totalWords} kata, target minimal 3 menit / >= {$minWordsFloor} kata).",
                422
            );
        }

        $payload = ['segmen' => $normalized];

        $validator = Validator::make($payload, [
            'segmen' => ['required', 'array', 'min:3', 'max:30'],
            'segmen.*.bab_ke' => ['required', 'integer', 'min:1'],
            'segmen.*.judul' => ['required', 'string', 'min:3', 'max:200'],
            'segmen.*.teks_layar' => ['required', 'string', 'min:5', 'max:1500'],
            'segmen.*.naskah_narasi' => ['required', 'string', 'min:15', 'max:2500'],
            'segmen.*.ekspresi' => ['required', 'string', 'in:'.implode(',', RoadmapLevelSegment::ALLOWED_EXPRESSIONS)],
            'segmen.*.tipe_visual' => ['required', 'string', 'in:'.implode(',', RoadmapLevelSegment::ALLOWED_VISUAL_TYPES)],
            'segmen.*.deskripsi_ilustrasi' => ['nullable', 'string', 'max:1000'],
            'segmen.*.contoh_kode' => ['nullable', 'string', 'max:4000'],
            'segmen.*.bahasa_kode' => ['nullable', 'string', 'max:40'],
        ]);

        if ($validator->fails()) {
            throw new RuntimeException('Validasi JSON materi gagal: '.implode('; ', $validator->errors()->all()), 422);
        }

        /** @var array{segmen: array<int, array{bab_ke: int, judul: string, teks_layar: string, naskah_narasi: string, ekspresi: string, tipe_visual: string, deskripsi_ilustrasi: string, contoh_kode: string|null, bahasa_kode: string|null}>} $validated */
        $validated = $validator->validated();

        return $validated;
    }
}
