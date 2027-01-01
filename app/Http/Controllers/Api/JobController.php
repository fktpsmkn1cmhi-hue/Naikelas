<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\JobRecommendationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobController extends Controller
{
    private const TRACKS = [
        'Web & Aplikasi Digital',
        'Administrasi Kantor & Data',
        'Desain Grafis & Konten Sosial Media',
        'Customer Service & Operasional Bisnis',
    ];

    public function index(Request $request, JobRecommendationService $jobs): JsonResponse
    {
        try {
            $targetRole = (string) $request->query('targetRole', '');
            $category = (string) $request->query('category', 'Semua');
            $city = (string) $request->query('city', 'Semua');
            $limit = $request->integer('limit', 10);

            // Prioritaskan filter kategori eksplisit; jika tidak ada, turunkan track dari targetRole.
            $track = null;
            if ($category !== '' && $category !== 'Semua') {
                $track = $category;
            } elseif ($targetRole !== '') {
                $track = $this->guessTrack($targetRole);
            }

            // Ambil kandidat lebih banyak dulu agar filter kota tidak kehilangan
            // lowongan yang peringkatnya di luar batas limit yang diminta.
            $result = $jobs->recommend($request->user(), 50, $track);
            $items = $result['items'];

            if ($city !== '' && $city !== 'Semua') {
                $items = array_values(array_filter(
                    $items,
                    fn (array $job): bool => str_contains((string) ($job['location'] ?? ''), $city),
                ));
            }

            // Baru potong ke limit yang diminta user setelah semua filter diterapkan.
            $items = array_slice($items, 0, $limit);

            return response()->json([
                'success' => true,
                'data' => [
                    'items' => $items,
                    'source' => $result['source'],
                ],
            ]);
        } catch (\Throwable $e) {
            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memuat data lowongan.',
                'code' => 'JOB_ERROR',
            ], 500);
        }
    }

    public function aiRecommendations(Request $request, JobRecommendationService $jobs): JsonResponse
    {
        try {
            $user = $request->user();
            $skills = $jobs->collectUserSkills($user);
            $recommendations = $jobs->generateAiRecommendations($user, $skills);

            return response()->json([
                'success' => true,
                'data' => $recommendations,
            ]);
        } catch (\Throwable $e) {
            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memuat rekomendasi AI.',
                'code' => 'JOB_AI_ERROR',
            ], 500);
        }
    }

    /**
     * Turunkan nama track dari targetRole (bisa berupa nama track langsung atau judul posisi).
     */
    private function guessTrack(string $targetRole): ?string
    {
        foreach (self::TRACKS as $track) {
            if (mb_strtolower($track) === mb_strtolower(trim($targetRole))) {
                return $track;
            }
        }

        $lower = mb_strtolower($targetRole);

        if (str_contains($lower, 'admin') || str_contains($lower, 'data') || str_contains($lower, 'excel')) {
            return 'Administrasi Kantor & Data';
        }
        if (str_contains($lower, 'desain') || str_contains($lower, 'design') || str_contains($lower, 'konten') || str_contains($lower, 'sosial')) {
            return 'Desain Grafis & Konten Sosial Media';
        }
        if (str_contains($lower, 'customer') || str_contains($lower, 'cs ') || str_contains($lower, 'operasional') || str_contains($lower, 'support')) {
            return 'Customer Service & Operasional Bisnis';
        }
        if (str_contains($lower, 'web') || str_contains($lower, 'developer') || str_contains($lower, 'frontend') || str_contains($lower, 'android') || str_contains($lower, 'aplikasi')) {
            return 'Web & Aplikasi Digital';
        }

        return null;
    }
}
