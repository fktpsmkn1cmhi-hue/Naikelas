<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\DecisionRequest;
use App\Models\Approval;
use App\Services\ApprovalService;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class ApprovalController extends Controller
{
    public function __construct(
        private ApprovalService $service,
    ) {}

    public function decide(DecisionRequest $request, Approval $approval): JsonResponse
    {
        try {
            $result = $this->service->decide(
                $approval,
                $request->user(),
                $request->validated('decision'),
            );

            return response()->json([
                'success' => true,
                'data' => $result,
                'message' => 'Keputusan berhasil disimpan.',
            ]);
        } catch (AccessDeniedHttpException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'code' => 'FORBIDDEN',
            ], 403);
        } catch (ConflictHttpException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'code' => 'ALREADY_DECIDED',
            ], 409);
        }
    }
}
