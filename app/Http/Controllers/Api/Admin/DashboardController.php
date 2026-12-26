<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AgentRun;
use App\Models\Approval;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalUsers = User::count();
        $activeUsers = User::where('updated_at', '>=', now()->subDays(7))->count();
        $totalRuns = AgentRun::count();

        $totalApprovals = Approval::count();
        $approvedCount = Approval::where('decision', 'approved')->count();
        $approvalRate = $totalApprovals > 0
            ? round(($approvedCount / $totalApprovals) * 100, 1)
            : 0;

        $totalQuotaUsed = (int) User::sum('ai_usage_count');

        return response()->json([
            'success' => true,
            'data' => [
                'totalUsers' => $totalUsers,
                'activeUsers' => $activeUsers,
                'totalRuns' => $totalRuns,
                'approvalRate' => $approvalRate,
                'totalQuotaUsed' => $totalQuotaUsed,
            ],
        ]);
    }
}
