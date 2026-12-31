<?php

declare(strict_types=1);

namespace App\Services;

use DOMDocument;
use DOMElement;
use DOMXPath;
use RuntimeException;
use ZipArchive;

/**
 * Membaca file .docx dan memecahnya menjadi bab berdasarkan Heading 1.
 * Heading 2 dan seterusnya tetap berada di dalam isi bab. Hanya teks yang diambil.
 */
class DocxChapterParser
{
    private const NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

    private const MAX_XML_BYTES = 20_000_000;

    /**
     * @return list<array{title: string, content: string}>
     */
    public function parse(string $path): array
    {
        if (! class_exists(ZipArchive::class)) {
            throw new RuntimeException('Ekstensi PHP "zip" belum aktif di server.');
        }

        $zip = new ZipArchive;
        if ($zip->open($path) !== true) {
            throw new RuntimeException('File tidak bisa dibuka. Pastikan formatnya .docx.');
        }

        try {
            $documentXml = $this->readEntry($zip, 'word/document.xml');
            $stylesXml = $this->readEntry($zip, 'word/styles.xml');
        } finally {
            $zip->close();
        }

        if ($documentXml === null) {
            throw new RuntimeException('Isi dokumen Word tidak ditemukan. Pastikan formatnya .docx.');
        }

        $headingStyles = $stylesXml === null ? [] : $this->headingStyles($stylesXml);
        $xpath = $this->xpath($documentXml);

        $chapters = [];
        $title = null;
        $lines = [];
        $foundHeading = false;

        foreach ($xpath->query('//w:body//w:p[not(ancestor::*[local-name()="Fallback"])]') as $paragraph) {
            $text = $this->paragraphText($xpath, $paragraph);
            if ($text === '') {
                continue;
            }

            $level = $this->headingLevel($xpath, $paragraph, $headingStyles);

            if ($level === 1) {
                $this->pushChapter($chapters, $title, $lines);
                $title = $text;
                $lines = [];
                $foundHeading = true;

                continue;
            }

            $lines[] = $level !== null ? "\n## {$text}" : $text;
        }

        $this->pushChapter($chapters, $title, $lines);

        if (! $foundHeading) {
            throw new RuntimeException('Tidak ada judul bab. Beri gaya "Heading 1" pada setiap judul bab di Word.');
        }

        return $chapters;
    }

    private function pushChapter(array &$chapters, ?string $title, array $lines): void
    {
        $content = trim(implode("\n", $lines));
        if ($content === '') {
            return; // judul tanpa isi (misalnya halaman sampul) dilewati
        }

        $chapters[] = [
            'title' => mb_substr($title ?? 'Pendahuluan', 0, 250),
            'content' => $content,
        ];
    }

    private function readEntry(ZipArchive $zip, string $name): ?string
    {
        $stat = $zip->statName($name);
        if ($stat === false) {
            return null;
        }

        if ($stat['size'] > self::MAX_XML_BYTES) {
            throw new RuntimeException('Isi dokumen terlalu besar.');
        }

        $content = $zip->getFromName($name);

        return $content === false ? null : $content;
    }

    private function xpath(string $xml): DOMXPath
    {
        $dom = new DOMDocument;
        if (str_contains($xml, '<!DOCTYPE') || ! @$dom->loadXML($xml, LIBXML_NONET)) {
            throw new RuntimeException('Dokumen Word rusak atau tidak valid.');
        }

        $xpath = new DOMXPath($dom);
        $xpath->registerNamespace('w', self::NS);

        return $xpath;
    }

    /**
     * Petakan id gaya ke level heading. Nama gaya bawaan tetap "heading N"
     * walaupun Word-nya berbahasa Indonesia.
     *
     * @return array<string, int>
     */
    private function headingStyles(string $stylesXml): array
    {
        $xpath = $this->xpath($stylesXml);
        $map = [];

        foreach ($xpath->query('//w:style') as $style) {
            $name = $xpath->evaluate('string(w:name/@w:val)', $style);
            if (preg_match('/^heading (\d)$/i', $name, $match) === 1) {
                $map[$style->getAttributeNS(self::NS, 'styleId')] = (int) $match[1];
            }
        }

        return $map;
    }

    private function headingLevel(DOMXPath $xpath, DOMElement $paragraph, array $headingStyles): ?int
    {
        $styleId = $xpath->evaluate('string(w:pPr/w:pStyle/@w:val)', $paragraph);
        if (isset($headingStyles[$styleId])) {
            return $headingStyles[$styleId];
        }

        return preg_match('/^heading(\d)$/i', $styleId, $match) === 1 ? (int) $match[1] : null;
    }

    private function paragraphText(DOMXPath $xpath, DOMElement $paragraph): string
    {
        $text = '';

        foreach ($xpath->query('.//w:r/w:t | .//w:r/w:tab | .//w:r/w:br', $paragraph) as $node) {
            // Lewati teks milik paragraf lain di dalamnya (kotak teks)
            if ($xpath->query('ancestor::w:p[1]', $node)->item(0) !== $paragraph) {
                continue;
            }

            $text .= match ($node->localName) {
                'tab' => ' ',
                'br' => "\n",
                default => $node->textContent,
            };
        }

        return trim($text);
    }
}
