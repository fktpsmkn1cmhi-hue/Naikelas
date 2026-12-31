<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PlacementQuestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PlacementQuestionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = PlacementQuestion::query()->latest();

        if ($request->filled('category')) {
            $query->where('category', $request->string('category')->toString());
        }

        if ($request->filled('field')) {
            $query->where('field', $request->string('field')->toString());
        }

        return response()->json([
            'success' => true,
            'data' => $query->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'in:'.implode(',', PlacementQuestion::CATEGORIES)],
            'field' => ['nullable', 'string', 'max:120'],
            'question' => ['required', 'string', 'min:8', 'max:600'],
            'options' => ['required', 'array', 'min:2', 'max:4'],
            'options.*' => ['required', 'string', 'min:1', 'max:240'],
            'correct_index' => ['required', 'integer', 'min:0', 'max:3'],
        ]);

        if ($validated['correct_index'] >= count($validated['options'])) {
            return response()->json([
                'success' => false,
                'message' => 'Indeks jawaban benar melebihi jumlah pilihan.',
            ], 422);
        }

        $field = trim((string) ($validated['field'] ?? ''));

        $item = PlacementQuestion::create([
            'created_by' => $request->user()->id,
            'category' => $validated['category'],
            'field' => $field !== '' ? $field : null,
            'question' => trim($validated['question']),
            'options' => array_values(array_map(fn ($o) => trim((string) $o), $validated['options'])),
            'correct_index' => (int) $validated['correct_index'],
        ]);

        return response()->json([
            'success' => true,
            'data' => $item,
            'message' => 'Soal tes penempatan berhasil ditambahkan.',
        ], 201);
    }

    public function destroy(PlacementQuestion $placementQuestion): JsonResponse
    {
        $placementQuestion->delete();

        return response()->json([
            'success' => true,
            'message' => 'Soal tes berhasil dihapus.',
        ]);
    }
}
