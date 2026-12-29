<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateVideoMaterialJob;
use App\Models\VideoMaterial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class VideoMaterialAdminController extends Controller
{
    public function index(): JsonResponse
    {
        $items = VideoMaterial::with('segments')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $items,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:200'],
            'source_content' => ['required', 'string', 'min:20', 'max:15000'],
        ]);

        $material = VideoMaterial::create([
            'created_by' => $request->user()->id,
            'title' => trim($validated['title']),
            'source_content' => trim($validated['source_content']),
            'status' => VideoMaterial::STATUS_PROCESSING,
            'total_segments' => 0,
            'completed_segments' => 0,
        ]);

        GenerateVideoMaterialJob::dispatch($material->id);

        return response()->json([
            'success' => true,
            'message' => 'Materi diterima dan masuk antrean pembuatan naskah, gambar, dan suara.',
            'data' => $material->load('segments'),
        ], 201);
    }

    public function show(VideoMaterial $videoMaterial): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $videoMaterial->load('segments'),
        ]);
    }

    public function retry(VideoMaterial $videoMaterial): JsonResponse
    {
        if ($videoMaterial->status === VideoMaterial::STATUS_PUBLISHED) {
            return response()->json([
                'success' => false,
                'message' => 'Materi yang sudah terbit tidak perlu diproses ulang.',
            ], 422);
        }

        $videoMaterial->update([
            'status' => VideoMaterial::STATUS_PROCESSING,
            'error_message' => null,
        ]);

        GenerateVideoMaterialJob::dispatch($videoMaterial->id);

        return response()->json([
            'success' => true,
            'message' => 'Proses dilanjutkan dari bagian yang belum selesai.',
            'data' => $videoMaterial->fresh('segments'),
        ]);
    }

    public function publish(VideoMaterial $videoMaterial): JsonResponse
    {
        $videoMaterial->load('segments');

        if ($videoMaterial->segments->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Belum ada bagian materi untuk diterbitkan.',
            ], 422);
        }

        $incomplete = $videoMaterial->segments->first(
            fn ($seg) => empty($seg->image_path) || empty($seg->audio_path)
        );

        if ($incomplete) {
            return response()->json([
                'success' => false,
                'message' => 'Masih ada bagian yang belum memiliki gambar atau suara. Lanjutkan proses terlebih dahulu.',
            ], 422);
        }

        $videoMaterial->update([
            'status' => VideoMaterial::STATUS_PUBLISHED,
            'published_at' => now(),
            'error_message' => null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Video materi berhasil diterbitkan dan kini bisa ditonton pengguna.',
            'data' => $videoMaterial->fresh('segments'),
        ]);
    }

    public function unpublish(VideoMaterial $videoMaterial): JsonResponse
    {
        $videoMaterial->update([
            'status' => VideoMaterial::STATUS_DRAFT,
            'published_at' => null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Materi dikembalikan ke status draf.',
            'data' => $videoMaterial->fresh('segments'),
        ]);
    }

    public function destroy(VideoMaterial $videoMaterial): JsonResponse
    {
        $id = $videoMaterial->id;
        $videoMaterial->delete();

        Storage::disk('public')->deleteDirectory("video-materi/{$id}");

        return response()->json([
            'success' => true,
            'message' => 'Video materi beserta aset gambar dan suaranya telah dihapus.',
        ]);
    }
}
