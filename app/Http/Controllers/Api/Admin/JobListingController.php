<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\JobListing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobListingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $jobs = JobListing::query()
            ->when($request->query('search'), function ($query, $search) {
                $query->where('title', 'like', "%{$search}%")
                    ->orWhere('company', 'like', "%{$search}%");
            })
            ->when($request->query('track'), function ($query, $track) {
                $query->where('track', $track);
            })
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return response()->json(array_merge(
            ['success' => true],
            $jobs->toArray(),
        ));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'company' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'type' => ['sometimes', 'string', 'in:Penuh waktu,Kontrak,Magang'],
            'description' => ['nullable', 'string'],
            'track' => ['required', 'string', 'in:Web & Aplikasi Digital,Administrasi Kantor & Data,Desain Grafis & Konten Sosial Media,Customer Service & Operasional Bisnis'],
            'salary' => ['nullable', 'string', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $job = JobListing::create($validated);

        return response()->json([
            'success' => true,
            'data' => $job,
            'message' => 'Lowongan berhasil dibuat.',
        ], 201);
    }

    public function update(Request $request, JobListing $jobsListing): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'company' => ['sometimes', 'string', 'max:255'],
            'location' => ['sometimes', 'string', 'max:255'],
            'type' => ['sometimes', 'string', 'in:Penuh waktu,Kontrak,Magang'],
            'description' => ['nullable', 'string'],
            'track' => ['sometimes', 'string', 'in:Web & Aplikasi Digital,Administrasi Kantor & Data,Desain Grafis & Konten Sosial Media,Customer Service & Operasional Bisnis'],
            'salary' => ['nullable', 'string', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $jobsListing->update($validated);

        return response()->json([
            'success' => true,
            'data' => $jobsListing->fresh(),
            'message' => 'Lowongan berhasil diperbarui.',
        ]);
    }

    public function destroy(JobListing $jobsListing): JsonResponse
    {
        $jobsListing->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lowongan berhasil dihapus.',
        ]);
    }
}
