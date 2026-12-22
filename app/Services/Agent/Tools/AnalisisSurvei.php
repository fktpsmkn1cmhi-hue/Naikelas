<?php

namespace App\Services\Agent\Tools;

class AnalisisSurvei
{
    public const TRACKS = [
        'Web & Aplikasi Digital',
        'Administrasi Kantor & Data',
        'Desain Grafis & Konten Sosial Media',
        'Customer Service & Operasional Bisnis',
    ];

    private const TRACK_KEYWORDS = [
        'Administrasi Kantor & Data' => ['admin', 'excel', 'data', 'kantor'],
        'Desain Grafis & Konten Sosial Media' => ['desain', 'design', 'konten', 'sosial', 'figma'],
        'Customer Service & Operasional Bisnis' => ['customer', 'cs', 'layanan', 'operasional'],
    ];

    private const TRACK_REQUIRED_SKILLS = [
        'Web & Aplikasi Digital' => [
            'HTML5 Semantik',
            'CSS Layout & Responsif',
            'JavaScript ES6 & DOM',
            'Git & Kolaborasi Tim',
            'Mini Proyek Portofolio',
        ],
        'Administrasi Kantor & Data' => [
            'Surat Menyurat & Arsip Digital',
            'Rumus Excel (IF, VLOOKUP/XLOOKUP)',
            'Pivot Table & Laporan Mingguan',
            'Manajemen Jadwal & Notulensi',
            'Tes Kecepatan & Ketelitian Data',
        ],
        'Desain Grafis & Konten Sosial Media' => [
            'Tipografi, Warna & Hierarki Visual',
            'Desain Feed & Carousel (Canva/Figma)',
            'Copywriting Singkat & Kalender Konten',
            'Eksekusi Brief Klien & Revisi',
            'Portofolio Visual & Pitching',
        ],
        'Customer Service & Operasional Bisnis' => [
            'Komunikasi Empatik & Standar Layanan',
            'Penanganan Keluhan & Eskalasi Tiket',
            'Pencatatan Transaksi & Spreadsheet',
            'Koordinasi Gudang / Pengiriman',
            'Simulasi Roleplay Layanan Pelanggan',
        ],
    ];

    private const SKILL_MATCH_MAP = [
        'html' => 'HTML',
        'excel' => 'Excel',
        'arsip' => 'Office',
        'canva' => 'Canva',
        'komunikasi' => 'Komunikasi',
    ];

    public function inferTrack(string $goalText): string
    {
        $lower = mb_strtolower($goalText);

        foreach (self::TRACK_KEYWORDS as $track => $keywords) {
            foreach ($keywords as $keyword) {
                if (str_contains($lower, $keyword)) {
                    return $track;
                }
            }
        }

        return 'Web & Aplikasi Digital';
    }

    public function extractTargetRole(string $goalText, string $trackName = 'Web & Aplikasi Digital'): string
    {
        $lower = mb_strtolower($goalText);
        $isRemote = str_contains($lower, 'remote') || str_contains($lower, 'wfh');
        $suffix = $isRemote ? ' (Remote)' : '';

        return match ($trackName) {
            'Desain Grafis & Konten Sosial Media' => "Desainer Konten Media Sosial{$suffix}",
            'Administrasi Kantor & Data' => (str_contains($lower, 'excel') || str_contains($lower, 'data'))
                ? "Staff Administrasi & Excel{$suffix}"
                : "Staff Administrasi Kantor{$suffix}",
            'Customer Service & Operasional Bisnis' => "Customer Support & Operasional{$suffix}",
            default => str_contains($lower, 'front')
                ? "Junior Front-End Developer{$suffix}"
                : "Junior Web Developer{$suffix}",
        };
    }

    public function inferHours(string $goalText): string
    {
        $lower = mb_strtolower($goalText);

        if (str_contains($lower, '1 bulan') || str_contains($lower, '2 bulan') || str_contains($lower, 'cepat')) {
            return '11–15 jam / minggu (Fokus)';
        }

        if (str_contains($lower, 'santai') || str_contains($lower, '6 bulan')) {
            return '3–5 jam / minggu (Santai)';
        }

        return '6–10 jam / minggu (Seimbang)';
    }

    public function weeklyTargetSessions(string $weeklyHours): int
    {
        if (str_contains($weeklyHours, '15')) {
            return 5;
        }
        if (str_contains($weeklyHours, '11')) {
            return 4;
        }
        if (str_contains($weeklyHours, '6')) {
            return 3;
        }

        return 2;
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{targetRole: string, requiredSkills: list<string>, ownedSkills: list<string>, missingSkills: list<string>, matchPercent: int}
     */
    public function computeTargetJobMatch(array $answers, string $trackName, int $completedCount = 0, int $totalItems = 20): array
    {
        $requiredSkills = self::TRACK_REQUIRED_SKILLS[$trackName] ?? self::TRACK_REQUIRED_SKILLS['Web & Aplikasi Digital'];
        $userSkills = is_array($answers['skills'] ?? null) ? $answers['skills'] : [];
        $hasAnySkill = count($userSkills) > 0 && ! in_array('Belum ada, mulai dari nol', $userSkills, true);

        $completedLevels = intdiv($completedCount, 4);
        $ownedSkills = [];
        $missingSkills = [];

        foreach ($requiredSkills as $idx => $req) {
            $matchedFromSurvey = false;

            if ($hasAnySkill) {
                $reqLower = mb_strtolower($req);
                foreach (self::SKILL_MATCH_MAP as $needle => $surveyKeyword) {
                    if (str_contains($reqLower, $needle)) {
                        foreach ($userSkills as $skill) {
                            if (str_contains($skill, $surveyKeyword)) {
                                $matchedFromSurvey = true;
                                break 2;
                            }
                        }
                    }
                }
            }

            if ($matchedFromSurvey || $idx < $completedLevels) {
                $ownedSkills[] = $req;
            } else {
                $missingSkills[] = $req;
            }
        }

        $baseFromSurvey = $hasAnySkill ? 38 : 28;
        $progressGain = $totalItems > 0 ? (int) round(($completedCount / $totalItems) * 56) : 0;
        $matchPercent = min(96, $baseFromSurvey + $progressGain);

        return [
            'targetRole' => $answers['careerGoal'] ?? (self::TRACK_REQUIRED_SKILLS[$trackName] ? $trackName : 'Web & Aplikasi Digital'),
            'requiredSkills' => $requiredSkills,
            'ownedSkills' => $ownedSkills,
            'missingSkills' => $missingSkills,
            'matchPercent' => $matchPercent,
        ];
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array<string, mixed>
     */
    public function analyze(array $answers): array
    {
        $trackName = $answers['interest'] ?? $this->inferTrack($answers['careerGoal'] ?? '');
        $careerGoal = $answers['careerGoal'] ?? '';
        $weeklyHours = $answers['weeklyHours'] ?? '6–10 jam / minggu (Seimbang)';

        $userSkills = is_array($answers['skills'] ?? null) ? $answers['skills'] : [];
        $currentSkills = (count($userSkills) > 0 && ! in_array('Belum ada, mulai dari nol', $userSkills, true))
            ? $userSkills
            : ['Belum ada, mulai dari nol'];

        $targetRole = ! empty($careerGoal)
            ? $careerGoal
            : $this->extractTargetRole($careerGoal, $trackName);

        return [
            'trackName' => $trackName,
            'targetRole' => $targetRole,
            'weeklyHours' => $weeklyHours,
            'weeklyTargetSessions' => $this->weeklyTargetSessions($weeklyHours),
            'currentSkills' => $currentSkills,
            'targetJobMatch' => $this->computeTargetJobMatch($answers, $trackName),
        ];
    }
}
