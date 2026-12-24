<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\A2uiAgentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class A2uiController extends Controller
{
    public function __construct(
        private readonly A2uiAgentService $a2ui,
    ) {}

    /**
     * POST /api/sdm/a2ui/generate
     * Menghasilkan pesan A2UI v1.0 untuk dirender oleh @a2ui/react.
     */
    public function generate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'prompt' => ['required', 'string', 'min:2', 'max:2000'],
            'surface_id' => ['nullable', 'string', 'max:80'],
            'use_demo' => ['nullable', 'boolean'],
        ]);

        $result = $this->a2ui->generateUi(
            (string) $validated['prompt'],
            (string) ($validated['surface_id'] ?? 'naikelas_ai_surface'),
            (bool) ($validated['use_demo'] ?? false),
        );

        return response()->json([
            'ok' => true,
            'protocol_version' => A2uiAgentService::PROTOCOL_VERSION,
            'catalog_id' => A2uiAgentService::BASIC_CATALOG_ID,
            ...$result,
        ]);
    }

    /**
     * POST /api/sdm/a2ui/action
     * Menerima event aksi dari komponen A2UI (mis. klik Button) dan mengembalikan update UI.
     */
    public function action(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'surface_id' => ['required', 'string', 'max:80'],
            'action' => ['required', 'array'],
            'action.name' => ['required', 'string', 'max:100'],
            'action.context' => ['nullable', 'array'],
        ]);

        $result = $this->a2ui->handleAction(
            (string) $validated['surface_id'],
            (string) $validated['action']['name'],
            is_array($validated['action']['context'] ?? null) ? $validated['action']['context'] : [],
        );

        return response()->json([
            'ok' => true,
            'protocol_version' => A2uiAgentService::PROTOCOL_VERSION,
            ...$result,
        ]);
    }
}
