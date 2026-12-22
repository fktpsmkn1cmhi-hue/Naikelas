<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AgentRun;
use App\Models\Approval;
use App\Models\User;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    public function users(Request $request): StreamedResponse
    {
        $users = User::select('id', 'name', 'email', 'role', 'ai_quota', 'ai_usage_count', 'created_at')
            ->orderBy('id')
            ->get();

        return $this->streamCsv(
            'users-export.csv',
            ['ID', 'Nama', 'Email', 'Role', 'Kuota AI', 'Pemakaian AI', 'Terdaftar'],
            $users->map(fn (User $u) => [
                $u->id,
                $u->name,
                $u->email,
                $u->role,
                $u->ai_quota,
                $u->ai_usage_count,
                $u->created_at->toDateTimeString(),
            ])->all(),
        );
    }

    public function stats(Request $request): StreamedResponse
    {
        $totalUsers = User::count();
        $totalRuns = AgentRun::count();
        $totalApprovals = Approval::count();
        $approvedCount = Approval::where('decision', 'approved')->count();
        $approvalRate = $totalApprovals > 0
            ? round(($approvedCount / $totalApprovals) * 100, 1)
            : 0;
        $totalQuotaUsed = (int) User::sum('ai_usage_count');

        return $this->streamCsv(
            'stats-export.csv',
            ['Metrik', 'Nilai'],
            [
                ['Total Users', $totalUsers],
                ['Total Runs', $totalRuns],
                ['Total Approvals', $totalApprovals],
                ['Approved Count', $approvedCount],
                ['Approval Rate (%)', $approvalRate],
                ['Total Quota Used', $totalQuotaUsed],
            ],
        );
    }

    private function streamCsv(string $filename, array $headers, array $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($headers, $rows) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, $headers);
            foreach ($rows as $row) {
                fputcsv($handle, is_array($row) ? $row : $row->toArray());
            }
            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }
}
