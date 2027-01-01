<?php

namespace Tests\Unit;

use App\Models\JobListing;
use App\Services\Agent\Tools\CariLowongan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CariLowonganTest extends TestCase
{
    use RefreshDatabase;

    private CariLowongan $tool;

    protected function setUp(): void
    {
        parent::setUp();
        $this->tool = new CariLowongan;
        $this->seedJobs();
    }

    private function seedJobs(): void
    {
        JobListing::factory()->count(3)->track('Web & Aplikasi Digital')->create();
        JobListing::factory()->count(2)->track('Administrasi Kantor & Data')->create();
        JobListing::factory()->count(2)->track('Desain Grafis & Konten Sosial Media')->create();
        JobListing::factory()->count(2)->track('Customer Service & Operasional Bisnis')->create();
    }

    public function test_search_returns_items_and_source(): void
    {
        $result = $this->tool->search('Junior Web Developer');

        $this->assertArrayHasKey('items', $result);
        $this->assertArrayHasKey('source', $result);
        $this->assertSame('database', $result['source']);
    }

    public function test_search_web_track_returns_web_jobs(): void
    {
        $result = $this->tool->search('Junior Web Developer');

        $this->assertNotEmpty($result['items']);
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

    public function test_search_with_empty_database_returns_no_items(): void
    {
        JobListing::query()->delete();

        $result = $this->tool->search('Junior Web Developer');

        $this->assertSame([], $result['items']);
        $this->assertSame('database', $result['source']);
    }

    public function test_match_score_reflects_user_skills(): void
    {
        JobListing::query()->delete();
        JobListing::factory()->track('Web & Aplikasi Digital')->create([
            'required_skills' => ['JavaScript ES6', 'React Component', 'Git'],
        ]);

        $result = $this->tool->search('Junior Web Developer', 5, ['JavaScript ES6', 'React Component', 'Git']);

        $this->assertNotEmpty($result['items']);
        $this->assertSame(100, $result['items'][0]['matchScore']);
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
