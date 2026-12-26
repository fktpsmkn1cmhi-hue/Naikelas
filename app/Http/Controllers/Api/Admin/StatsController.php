<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\AgentRun;
use App\Models\Approval;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function index(): JsonResponse
    {
        $totalUsers = User::count();
        $totalRuns = AgentRun::count();
        $totalApprovals = Approval::count();
        $approvedCount = Approval::where('decision', 'approved')->count();
        $approvalRate = $totalApprovals > 0
            ? round(($approvedCount / $totalApprovals) * 100, 1)
            : 0;

        return response()->json([
            'success' => true,
            'data' => [
                'totalUsers' => $totalUsers,
                'totalRuns' => $totalRuns,
                'totalApprovals' => $totalApprovals,
                'approvedCount' => $approvedCount,
                'approvalRate' => $approvalRate,
            ],
        ]);
    }

    public function activityLogs(Request $request): JsonResponse
    {
        $logs = ActivityLog::query()
            ->when($request->query('action'), function ($query, $action) {
                $query->where('action', $action);
            })
            ->when($request->query('user_id'), function ($query, $userId) {
                $query->where('user_id', $userId);
            })
            ->when($request->query('tool_name'), function ($query, $toolName) {
                $query->where('action', 'like', "%{$toolName}%");
            })
            ->when($request->query('date_from'), function ($query, $dateFrom) {
                $query->where('created_at', '>=', $dateFrom);
            })
            ->when($request->query('date_to'), function ($query, $dateTo) {
                $query->where('created_at', '<=', $dateTo.' 23:59:59');
            })
            ->latest('created_at')
            ->paginate($request->integer('per_page', 20));

        return response()->json(array_merge(
            ['success' => true],
            $logs->toArray(),
        ));
    }
}
