import React, { useEffect, useState, useCallback } from "react";
import { adminService } from "../../services/adminService";
import Button from "../../components/Button";

export default function AdminLogs() {
    const [data, setData] = useState(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ userId: "", toolName: "", dateFrom: "", dateTo: "" });

    const fetchLogs = useCallback(() => {
        setLoading(true);
        adminService
            .getActivityLogs({ page, ...filters })
            .then(setData)
            .finally(() => setLoading(false));
    }, [page, filters]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const handleFilter = (key) => (e) => {
        setFilters({ ...filters, [key]: e.target.value });
        setPage(1);
    };

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-[var(--y2k-text,#3a3a5c)]">Log Aktivitas</h2>

            <div className="flex flex-wrap gap-3 mb-4">
                <input
                    type="text"
                    placeholder="User ID"
                    value={filters.userId}
                    onChange={handleFilter("userId")}
                    className="border rounded px-3 py-2 text-sm w-24"
                />
                <input
                    type="text"
                    placeholder="Tool name"
                    value={filters.toolName}
                    onChange={handleFilter("toolName")}
                    className="border rounded px-3 py-2 text-sm w-36"
                />
                <input
                    type="date"
                    value={filters.dateFrom}
                    onChange={handleFilter("dateFrom")}
                    className="border rounded px-3 py-2 text-sm"
                />
                <input
                    type="date"
                    value={filters.dateTo}
                    onChange={handleFilter("dateTo")}
                    className="border rounded px-3 py-2 text-sm"
                />
            </div>

            {loading ? (
                <p className="text-gray-500">Memuat...</p>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm border border-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left px-3 py-2">Waktu</th>
                                    <th className="text-left px-3 py-2">User ID</th>
                                    <th className="text-left px-3 py-2">Aksi</th>
                                    <th className="text-left px-3 py-2">Detail</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.data?.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="border-t border-gray-100 hover:bg-gray-50"
                                    >
                                        <td className="px-3 py-2 text-xs text-gray-500 whitespace-nowrap">
                                            {log.created_at}
                                        </td>
                                        <td className="px-3 py-2">{log.user_id ?? "-"}</td>
                                        <td className="px-3 py-2 font-mono text-xs">
                                            {log.action}
                                        </td>
                                        <td className="px-3 py-2 text-xs text-gray-500 max-w-xs truncate">
                                            {JSON.stringify(log.meta)}
                                        </td>
                                    </tr>
                                ))}
                                {(!data?.data || data.data.length === 0) && (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-3 py-6 text-center text-gray-400"
                                        >
                                            Belum ada log aktivitas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {data && data.last_page > 1 && (
                        <div className="flex gap-2 mt-4 justify-center">
                            <Button
                                size="sm"
                                variant="ghost"
                                disabled={page <= 1}
                                onClick={() => setPage(page - 1)}
                            >
                                Sebelumnya
                            </Button>
                            <span className="text-sm text-gray-500 self-center">
                                Hal. {page} / {data.last_page}
                            </span>
                            <Button
                                size="sm"
                                variant="ghost"
                                disabled={page >= data.last_page}
                                onClick={() => setPage(page + 1)}
                            >
                                Berikutnya
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
