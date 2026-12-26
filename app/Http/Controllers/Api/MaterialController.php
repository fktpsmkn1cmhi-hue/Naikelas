<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Roadmap;
use App\Services\MaterialGenerator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MaterialController extends Controller
{
    public function index(Request $request, Roadmap $roadmap, MaterialGenerator $generator): JsonResponse
    {
        if ($roadmap->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
                'code' => 'FORBIDDEN',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $generator->forRoadmap($roadmap),
        ]);
    }
}
