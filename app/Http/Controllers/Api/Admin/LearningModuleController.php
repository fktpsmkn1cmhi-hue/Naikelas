<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\LearningModule;
use App\Services\DocxChapterParser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use RuntimeException;

class LearningModuleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => LearningModule::withCount('chapters')->latest()->get(),
        ]);
    }

    public function store(Request $request, DocxChapterParser $parser): JsonResponse
    {
        $validated = $request->validate([
            'field' => ['required', 'string', 'min:3', 'max:100'],
            'level' => ['required', Rule::in(LearningModule::LEVELS)],
            'requires_programming' => ['required', 'boolean'],
            'is_programming_basic' => ['required', 'boolean'],
            'file' => ['required', 'file', 'extensions:docx', 'max:10240'],
        ], [
            'file.required' => 'Pilih file Word terlebih dahulu.',
            'file.uploaded' => 'File gagal diunggah. Kemungkinan ukurannya melebihi batas PHP.',
            'file.extensions' => 'File harus berformat .docx.',
            'file.max' => 'Ukuran file maksimal 10 MB.',
        ]);

        try {
            $chapters = $parser->parse($request->file('file')->getRealPath());
        } catch (RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $module = DB::transaction(function () use ($request, $validated, $chapters) {
            $isBasic = (bool) $validated['is_programming_basic'];

            $module = LearningModule::create([
                'created_by' => $request->user()->id,
                'field' => trim($validated['field']),
                'level' => $validated['level'],
                // Modul dasar pemrograman tidak mungkin mensyaratkan dirinya sendiri
                'requires_programming' => ! $isBasic && (bool) $validated['requires_programming'],
                'is_programming_basic' => $isBasic,
                'original_filename' => $request->file('file')->getClientOriginalName(),
                'status' => LearningModule::STATUS_DRAFT,
            ]);

            foreach ($chapters as $index => $chapter) {
                $module->chapters()->create(['order_index' => $index + 1] + $chapter);
            }

            return $module;
        });

        return response()->json([
            'success' => true,
            'message' => 'Modul terbaca. Periksa daftar bab, lalu publikasikan.',
            'data' => $module->load('chapters'),
        ], 201);
    }

    public function show(LearningModule $learningModule): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $learningModule->load('chapters')]);
    }

    public function publish(LearningModule $learningModule): JsonResponse
    {
        $learningModule->update([
            'status' => LearningModule::STATUS_PUBLISHED,
            'published_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => $learningModule]);
    }

    public function unpublish(LearningModule $learningModule): JsonResponse
    {
        $learningModule->update([
            'status' => LearningModule::STATUS_DRAFT,
            'published_at' => null,
        ]);

        return response()->json(['success' => true, 'data' => $learningModule]);
    }

    public function destroy(LearningModule $learningModule): JsonResponse
    {
        $learningModule->delete();

        return response()->json(['success' => true]);
    }
}
