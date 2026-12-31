<?php

declare(strict_types=1);

namespace App\Services;

/**
 * Memahami perintah seperti "buatkan video fundamental cybersecurity bab 1-3"
 * tanpa memanggil AI, sehingga tidak memakai kuota.
 */
class VideoCommandParser
{
    private const LEVEL_WORDS = [
        'fundamental' => 'fundamental|pemula',
        'medium' => 'medium|intermediate|menengah',
        'expert' => 'expert|mahir',
    ];

    /**
     * @param  list<string>  $fields  Nama bidang yang tersedia
     * @return array{field: ?string, level: ?string, chapters: list<int>}
     */
    public function parse(string $command, array $fields): array
    {
        $text = mb_strtolower($command);
        $compact = $this->compact($text);

        // Bidang: abaikan spasi, pilih nama terpanjang yang cocok
        $field = null;
        foreach ($fields as $candidate) {
            $needle = $this->compact(mb_strtolower($candidate));
            if (str_contains($compact, $needle) && mb_strlen($needle) > mb_strlen($this->compact(mb_strtolower($field ?? '')))) {
                $field = $candidate;
            }
        }

        // Buang nama bidang dulu agar kata di dalamnya tidak terbaca sebagai tingkat
        $rest = $text;
        if ($field !== null) {
            $pattern = implode('\s*', array_map(
                fn (string $char) => preg_quote($char, '/'),
                mb_str_split($this->compact(mb_strtolower($field)))
            ));
            $rest = preg_replace("/{$pattern}/u", ' ', $text) ?? $text;
        }

        $level = null;
        foreach (self::LEVEL_WORDS as $key => $words) {
            if (preg_match("/\b({$words})\b/u", $rest) === 1) {
                $level = $key;
                break;
            }
        }

        // "pendahuluan" (juga ditulis "bab 1 (pendahuluan)") dianggap bab 0
        $rest = preg_replace('/bab\s*\d+\s*\(\s*pendahuluan\s*\)|pendahuluan/u', ' bab 0 ', $rest) ?? $rest;
        // Buang keterangan dalam kurung agar tidak memutus daftar nomor
        $rest = preg_replace('/\([^)]*\)/u', ' ', $rest) ?? $rest;

        $chapters = [];
        $range = '/bab\s*(\d+)\b.*?(?:-|–|sampai|hingga|s\/d|s\.d\.)\s*(?:bab\s*)?(\d+)/us';

        if (preg_match($range, $rest, $match) === 1) {
            $from = min((int) $match[1], 200);
            $to = min((int) $match[2], 200);
            $chapters = range(min($from, $to), max($from, $to));
        } elseif (preg_match('/\bbab\s*(\d+(?:\s*(?:dan|,|&)\s*(?:bab\s*)?\d+)*)/u', $rest, $match) === 1) {
            preg_match_all('/\d+/', $match[1], $numbers);
            $chapters = array_map(fn (string $n) => min((int) $n, 200), $numbers[0]);
        }

        return ['field' => $field, 'level' => $level, 'chapters' => array_values(array_unique($chapters))];
    }

    private function compact(string $value): string
    {
        return preg_replace('/[^\p{L}\p{N}]+/u', '', $value) ?? '';
    }
}
