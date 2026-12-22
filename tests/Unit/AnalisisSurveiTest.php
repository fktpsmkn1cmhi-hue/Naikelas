<?php

namespace Tests\Unit;

use App\Services\Agent\Tools\AnalisisSurvei;
use PHPUnit\Framework\TestCase;

class AnalisisSurveiTest extends TestCase
{
    private AnalisisSurvei $tool;

    protected function setUp(): void
    {
        parent::setUp();
        $this->tool = new AnalisisSurvei;
    }

    public function test_infer_track_returns_admin_for_excel_keyword(): void
    {
        $this->assertSame('Administrasi Kantor & Data', $this->tool->inferTrack('Saya ingin kerja excel di kantor'));
    }

    public function test_infer_track_returns_design_for_desain_keyword(): void
    {
        $this->assertSame('Desain Grafis & Konten Sosial Media', $this->tool->inferTrack('Mau jadi desain grafis'));
    }

    public function test_infer_track_returns_cs_for_customer_keyword(): void
    {
        $this->assertSame('Customer Service & Operasional Bisnis', $this->tool->inferTrack('customer service'));
    }

    public function test_infer_track_defaults_to_web(): void
    {
        $this->assertSame('Web & Aplikasi Digital', $this->tool->inferTrack('saya ingin jadi programmer'));
    }

    public function test_extract_target_role_web_default(): void
    {
        $this->assertSame('Junior Web Developer', $this->tool->extractTargetRole('web developer'));
    }

    public function test_extract_target_role_web_frontend(): void
    {
        $this->assertSame('Junior Front-End Developer', $this->tool->extractTargetRole('front end developer'));
    }

    public function test_extract_target_role_remote_suffix(): void
    {
        $this->assertSame('Junior Web Developer (Remote)', $this->tool->extractTargetRole('web developer remote'));
    }

    public function test_extract_target_role_admin_excel(): void
    {
        $this->assertSame(
            'Staff Administrasi & Excel',
            $this->tool->extractTargetRole('kerja data excel', 'Administrasi Kantor & Data')
        );
    }

    public function test_extract_target_role_admin_default(): void
    {
        $this->assertSame(
            'Staff Administrasi Kantor',
            $this->tool->extractTargetRole('kerja kantor', 'Administrasi Kantor & Data')
        );
    }

    public function test_extract_target_role_design(): void
    {
        $this->assertSame(
            'Desainer Konten Media Sosial',
            $this->tool->extractTargetRole('desain', 'Desain Grafis & Konten Sosial Media')
        );
    }

    public function test_extract_target_role_cs(): void
    {
        $this->assertSame(
            'Customer Support & Operasional',
            $this->tool->extractTargetRole('cs', 'Customer Service & Operasional Bisnis')
        );
    }

    public function test_infer_hours_fast(): void
    {
        $this->assertSame('11–15 jam / minggu (Fokus)', $this->tool->inferHours('mau cepat selesai'));
    }

    public function test_infer_hours_slow(): void
    {
        $this->assertSame('3–5 jam / minggu (Santai)', $this->tool->inferHours('santai saja'));
    }

    public function test_infer_hours_default(): void
    {
        $this->assertSame('6–10 jam / minggu (Seimbang)', $this->tool->inferHours('biasa aja'));
    }

    public function test_weekly_target_sessions(): void
    {
        $this->assertSame(5, $this->tool->weeklyTargetSessions('Lebih dari 15 jam / minggu (Intensif)'));
        $this->assertSame(5, $this->tool->weeklyTargetSessions('11–15 jam / minggu (Fokus)'));
        $this->assertSame(3, $this->tool->weeklyTargetSessions('6–10 jam / minggu (Seimbang)'));
        $this->assertSame(2, $this->tool->weeklyTargetSessions('3–5 jam / minggu (Santai)'));
    }

    public function test_compute_target_job_match_no_skills(): void
    {
        $result = $this->tool->computeTargetJobMatch(
            ['skills' => ['Belum ada, mulai dari nol'], 'careerGoal' => 'Junior Web Developer'],
            'Web & Aplikasi Digital',
        );

        $this->assertSame(28, $result['matchPercent']);
        $this->assertCount(5, $result['missingSkills']);
        $this->assertEmpty($result['ownedSkills']);
    }

    public function test_compute_target_job_match_with_html_skill(): void
    {
        $result = $this->tool->computeTargetJobMatch(
            ['skills' => ['Dasar HTML & CSS'], 'careerGoal' => 'Junior Web Developer'],
            'Web & Aplikasi Digital',
        );

        $this->assertSame(38, $result['matchPercent']);
        $this->assertContains('HTML5 Semantik', $result['ownedSkills']);
    }

    public function test_compute_target_job_match_with_completed_levels(): void
    {
        $result = $this->tool->computeTargetJobMatch(
            ['skills' => ['Belum ada, mulai dari nol'], 'careerGoal' => 'Junior Web Developer'],
            'Web & Aplikasi Digital',
            8,
            20,
        );

        $this->assertSame(28 + 22, $result['matchPercent']);
        $this->assertCount(2, $result['ownedSkills']);
    }

    public function test_analyze_returns_complete_structure(): void
    {
        $answers = [
            'background' => 'Siswa SMK',
            'major' => 'RPL',
            'interest' => 'Web & Aplikasi Digital',
            'skills' => ['Dasar HTML & CSS'],
            'careerGoal' => 'Junior Web Developer',
            'weeklyHours' => '6–10 jam / minggu (Seimbang)',
        ];

        $result = $this->tool->analyze($answers);

        $this->assertSame('Web & Aplikasi Digital', $result['trackName']);
        $this->assertSame('Junior Web Developer', $result['targetRole']);
        $this->assertSame(3, $result['weeklyTargetSessions']);
        $this->assertArrayHasKey('targetJobMatch', $result);
        $this->assertArrayHasKey('matchPercent', $result['targetJobMatch']);
    }
}
