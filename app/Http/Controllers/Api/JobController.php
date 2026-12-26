<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Agent\Tools\CariLowongan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobController extends Controller
{
    public function index(Request $request, CariLowongan $cariLowongan): JsonResponse
    {
        try {
            $targetRole = $request->query('targetRole', '');
            $category = $request->query('category', 'Semua');
            $city = $request->query('city', 'Semua');
            $limit = $request->integer('limit', 10);

            $result = $cariLowongan->search(
                $targetRole ?: 'Junior Web Developer',
                $limit,
            );

            $items = $result['items'];

            if ($category && $category !== 'Semua') {
                $items = array_values(array_filter(
                    $items,
                    fn (array $job): bool => $job['category'] === $category,
                ));
            }

            if ($city && $city !== 'Semua') {
                $items = array_values(array_filter(
                    $items,
                    fn (array $job): bool => str_contains($job['location'], $city),
                ));
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'items' => $items,
                    'source' => $result['source'],
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memuat data lowongan.',
                'code' => 'JOB_ERROR',
            ], 500);
        }
    }
}
