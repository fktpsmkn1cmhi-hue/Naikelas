<?php

namespace App\Services\Agent\Tools;

use App\Services\AI\FakeProvider;

class CariLowongan
{
    private const JOBS = [
        [
            'id' => 'job-1',
            'vendorId' => 'vnd-karya',
            'title' => 'Junior Front-End Web Developer',
            'vendor' => 'PT Karya Digital Nusantara',
            'category' => 'Web & Aplikasi Digital',
            'location' => 'Jakarta Selatan (Hybrid)',
            'type' => 'Penuh waktu',
            'salary' => 'Rp 4.500.000 – Rp 6.000.000',
            'matchScore' => 94,
            'skills' => ['HTML5 Semantik', 'CSS Layout', 'JavaScript ES6', 'Git'],
        ],
        [
            'id' => 'job-7',
            'vendorId' => 'vnd-karya',
            'title' => 'Magang UI & Layout Web',
            'vendor' => 'PT Karya Digital Nusantara',
            'category' => 'Web & Aplikasi Digital',
            'location' => 'Jakarta Selatan (Hybrid)',
            'type' => 'Magang',
            'salary' => 'Rp 2.200.000 – Rp 3.000.000',
            'matchScore' => 90,
            'skills' => ['HTML5 Semantik', 'CSS Dasar', 'Responsif HP'],
        ],
        [
            'id' => 'job-2',
            'vendorId' => 'vnd-harmoni',
            'title' => 'Staff Administrasi & Data Entry',
            'vendor' => 'CV Harmoni Solusi Kantor',
            'category' => 'Administrasi Kantor & Data',
            'location' => 'Bandung (WFO)',
            'type' => 'Penuh waktu',
            'salary' => 'Rp 3.800.000 – Rp 4.800.000',
            'matchScore' => 91,
            'skills' => ['Excel / Spreadsheet', 'Pengarsipan Digital', 'Google Workspace'],
        ],
        [
            'id' => 'job-6',
            'vendorId' => 'vnd-harmoni',
            'title' => 'Asisten Laporan & Spreadsheet',
            'vendor' => 'CV Harmoni Solusi Kantor',
            'category' => 'Administrasi Kantor & Data',
            'location' => 'Bandung / Remote',
            'type' => 'Kontrak',
            'salary' => 'Rp 4.000.000 – Rp 5.000.000',
            'matchScore' => 88,
            'skills' => ['Pivot Table', 'Laporan Mingguan', 'Surat Menyurat'],
        ],
        [
            'id' => 'job-3',
            'vendorId' => 'vnd-pastel',
            'title' => 'Junior Social Media & Visual Designer',
            'vendor' => 'Studio Pastel Kreatif',
            'category' => 'Desain Grafis & Konten Sosial Media',
            'location' => 'Remote (Seluruh Indonesia)',
            'type' => 'Kontrak',
            'salary' => 'Rp 4.000.000 – Rp 5.200.000',
            'matchScore' => 89,
            'skills' => ['Canva / Figma', 'Copywriting', 'Kalender Konten'],
        ],
        [
            'id' => 'job-4',
            'vendorId' => 'vnd-sinar',
            'title' => 'IT Support & Web Operations Trainee',
            'vendor' => 'PT Sinar Inovasi Teknologi',
            'category' => 'Web & Aplikasi Digital',
            'location' => 'Surabaya (WFO)',
            'type' => 'Magang',
            'salary' => 'Rp 3.200.000 – Rp 4.200.000',
            'matchScore' => 86,
            'skills' => ['HTML & CSS', 'Debugging Dasar', 'Komunikasi Tim'],
        ],
        [
            'id' => 'job-5',
            'vendorId' => 'vnd-niaga',
            'title' => 'Customer Support & Admin Operasional',
            'vendor' => 'PT Niaga Laju Bersama',
            'category' => 'Customer Service & Operasional Bisnis',
            'location' => 'Yogyakarta (Hybrid)',
            'type' => 'Penuh waktu',
            'salary' => 'Rp 3.500.000 – Rp 4.500.000',
            'matchScore' => 84,
            'skills' => ['Komunikasi', 'Email Profesional', 'Spreadsheet Dasar'],
        ],
    ];

    private const TRACK_MAP = [
        'Junior Front-End Web Developer' => 'Web & Aplikasi Digital',
        'Junior Web Developer' => 'Web & Aplikasi Digital',
        'Junior Front-End Developer' => 'Web & Aplikasi Digital',
        'Staff Administrasi & Data Entry' => 'Administrasi Kantor & Data',
        'Staff Administrasi Kantor' => 'Administrasi Kantor & Data',
        'Staff Administrasi & Excel' => 'Administrasi Kantor & Data',
        'Junior Social Media & Visual Designer' => 'Desain Grafis & Konten Sosial Media',
        'Desainer Konten Media Sosial' => 'Desain Grafis & Konten Sosial Media',
        'Customer Support & Admin Operasional' => 'Customer Service & Operasional Bisnis',
        'Customer Support & Operasional' => 'Customer Service & Operasional Bisnis',
    ];

    private FakeProvider $provider;

    public function __construct(?FakeProvider $provider = null)
    {
        $this->provider = $provider ?? new FakeProvider;
    }

    /**
     * @return array{items: list<array<string, mixed>>, source: string}
     */
    public function search(string $targetRole, int $limit = 5): array
    {
        $limit = max(1, min(10, $limit));

        $category = self::TRACK_MAP[$targetRole] ?? $this->guessCategory($targetRole);

        $this->provider->chat('search_jobs', [
            'targetRole' => $targetRole,
            'category' => $category,
        ]);

        $filtered = array_values(array_filter(
            self::JOBS,
            fn (array $job): bool => $job['category'] === $category,
        ));

        if (count($filtered) === 0) {
            $filtered = self::JOBS;
        }

        usort($filtered, fn (array $a, array $b): int => $b['matchScore'] <=> $a['matchScore']);

        return [
            'items' => array_slice($filtered, 0, $limit),
            'source' => 'dummy',
        ];
    }

    private function guessCategory(string $targetRole): string
    {
        $lower = mb_strtolower($targetRole);

        if (str_contains($lower, 'admin') || str_contains($lower, 'data') || str_contains($lower, 'excel')) {
            return 'Administrasi Kantor & Data';
        }
        if (str_contains($lower, 'desain') || str_contains($lower, 'design') || str_contains($lower, 'konten')) {
            return 'Desain Grafis & Konten Sosial Media';
        }
        if (str_contains($lower, 'customer') || str_contains($lower, 'cs') || str_contains($lower, 'operasional')) {
            return 'Customer Service & Operasional Bisnis';
        }

        return 'Web & Aplikasi Digital';
    }
}
