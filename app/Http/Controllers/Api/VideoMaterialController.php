<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VideoMaterial;
use Illuminate\Http\JsonResponse;

/**
 * Endpoint khusus pengguna: hanya membaca video materi yang sudah terbit.
 * Tidak pernah memicu panggilan AI apa pun.
 */
class VideoMaterialController extends Controller
{
    public function index(): JsonResponse
    {
        $items = VideoMaterial::with('segments')
            ->where('status', VideoMaterial::STATUS_PUBLISHED)
            ->orderByDesc('published_at')
            ->paginate(15);

        return response()->json(array_merge(
            ['success' => true],
            $items->toArray(),
        ));
    }

    public function show(VideoMaterial $videoMaterial): JsonResponse
    {
        if ($videoMaterial->status !== VideoMaterial::STATUS_PUBLISHED) {
            return response()->json([
                'success' => false,
                'message' => 'Video materi belum tersedia.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $videoMaterial->load('segments'),
        ]);
    }
}
