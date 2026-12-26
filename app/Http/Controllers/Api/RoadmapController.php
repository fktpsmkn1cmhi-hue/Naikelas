<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoadmapController extends Controller
{
    public function active(Request $request): JsonResponse
    {
        $roadmap = $request->user()
            ->roadmaps()
            ->where('approved', true)
            ->latest()
            ->with('levels')
            ->first();

        if (! $roadmap) {
            return response()->json([
                'success' => false,
                'message' => 'Belum ada roadmap aktif.',
                'code' => 'NOT_FOUND',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $roadmap,
        ]);
    }
}
