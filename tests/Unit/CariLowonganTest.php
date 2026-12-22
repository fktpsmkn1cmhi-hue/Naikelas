<?php

namespace Tests\Unit;

use App\Services\Agent\Tools\CariLowongan;
use PHPUnit\Framework\TestCase;

class CariLowonganTest extends TestCase
{
    private CariLowongan $tool;

    protected function setUp(): void
    {
        parent::setUp();
        $this->tool = new CariLowongan;
    }

    public function test_search_returns_items_and_source(): void
    {
        $result = $this->tool->search('Junior Web Developer');

        $this->assertArrayHasKey('items', $result);
        $this->assertArrayHasKey('source', $result);
        $this->assertSame('dummy', $result['source']);
    }

    public function test_search_web_track_returns_web_jobs(): void
    {
        $result = $this->tool->search('Junior Web Developer');

        foreach ($result['items'] as $job) {
            $this->assertSame('Web & Aplikasi Digital', $job['category']);
        }
    }

    public function test_search_admin_track(): void
    {
        $result = $this->tool->search('Staff Administrasi & Data Entry');

        $this->assertNotEmpty($result['items']);
        foreach ($result['items'] as $job) {
            $this->assertSame('Administrasi Kantor & Data', $job['category']);
        }
    }

    public function test_search_design_track(): void
    {
        $result = $this->tool->search('Desainer Konten Media Sosial');

        $this->assertNotEmpty($result['items']);
        $this->assertSame('Desain Grafis & Konten Sosial Media', $result['items'][0]['category']);
    }

    public function test_search_cs_track(): void
    {
        $result = $this->tool->search('Customer Support & Operasional');

        $this->assertNotEmpty($result['items']);
        $this->assertSame('Customer Service & Operasional Bisnis', $result['items'][0]['category']);
    }

    public function test_search_respects_limit(): void
    {
        $result = $this->tool->search('Junior Web Developer', 2);

        $this->assertCount(2, $result['items']);
    }

    public function test_search_limit_clamps_to_one(): void
    {
        $result = $this->tool->search('Junior Web Developer', 0);

        $this->assertCount(1, $result['items']);
    }

    public function test_search_limit_clamps_to_ten(): void
    {
        $result = $this->tool->search('Junior Web Developer', 99);

        $this->assertLessThanOrEqual(10, count($result['items']));
    }

    public function test_search_unknown_role_falls_back(): void
    {
        $result = $this->tool->search('Astronaut');

        $this->assertNotEmpty($result['items']);
    }

    public function test_items_sorted_by_match_score_desc(): void
    {
        $result = $this->tool->search('Junior Web Developer', 10);

        $scores = array_column($result['items'], 'matchScore');
        $sorted = $scores;
        rsort($sorted);

        $this->assertSame($sorted, $scores);
    }

    public function test_each_item_has_required_fields(): void
    {
        $result = $this->tool->search('Junior Web Developer');
        $required = ['id', 'title', 'vendor', 'category', 'location', 'type', 'salary', 'matchScore', 'skills'];

        foreach ($result['items'] as $item) {
            foreach ($required as $field) {
                $this->assertArrayHasKey($field, $item, "Job item missing field: {$field}");
            }
        }
    }
}
