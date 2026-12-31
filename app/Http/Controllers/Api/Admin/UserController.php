<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->when($request->query('search'), function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return response()->json(array_merge(
            ['success' => true],
            $users->toArray(),
        ));
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'role' => ['sometimes', 'string', 'in:user,admin'],
        ]);

        $user->forceFill($validated)->save();

        return response()->json([
            'success' => true,
            'data' => $user->fresh(),
            'message' => 'User berhasil diperbarui.',
        ]);
    }

    public function updateQuota(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'ai_quota' => ['required', 'integer', 'min:0', 'max:10000'],
        ]);

        $user->update($validated);

        return response()->json([
            'success' => true,
            'data' => $user->fresh(),
            'message' => 'Kuota AI berhasil diperbarui.',
        ]);
    }
}
