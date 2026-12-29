import React, { useEffect, useState, useCallback } from "react";
import { adminService } from "../../services/adminService";
import Button from "../../components/Button";

export default function AdminUsers() {
    const [data, setData] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [quotaEdit, setQuotaEdit] = useState({ userId: null, value: "" });

    const fetchUsers = useCallback(() => {
        setLoading(true);
        adminService
            .getUsers({ page, search })
            .then(setData)
            .finally(() => setLoading(false));
    }, [page, search]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleToggleRole = async (user) => {
        const newRole = user.role === "admin" ? "user" : "admin";
        await adminService.updateUserRole(user.id, newRole);
        fetchUsers();
    };

    const handleSaveQuota = async () => {
        if (!quotaEdit.userId) return;
        await adminService.updateUserQuota(quotaEdit.userId, parseInt(quotaEdit.value, 10));
        setQuotaEdit({ userId: null, value: "" });
        fetchUsers();
    };

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-[var(--y2k-text,#3a3a5c)]">
                Kelola Pengguna
            </h2>

            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Cari nama atau email..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    className="border border-gray-300 rounded px-3 py-2 text-sm w-full max-w-xs"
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
                                    <th className="text-left px-3 py-2">Nama</th>
                                    <th className="text-left px-3 py-2">Email</th>
                                    <th className="text-left px-3 py-2">Role</th>
                                    <th className="text-right px-3 py-2">Kuota</th>
                                    <th className="text-right px-3 py-2">Pemakaian</th>
                                    <th className="text-center px-3 py-2">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.data?.map((u) => (
                                    <tr
                                        key={u.id}
                                        className="border-t border-gray-100 hover:bg-gray-50"
                                    >
                                        <td className="px-3 py-2">{u.name}</td>
                                        <td className="px-3 py-2 text-gray-500">{u.email}</td>
                                        <td className="px-3 py-2">
                                            <span
                                                className={`text-xs font-semibold px-2 py-0.5 rounded ${u.role === "admin" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}
                                            >
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-right">
                                            {quotaEdit.userId === u.id ? (
                                                <div className="flex items-center gap-1 justify-end">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="10000"
                                                        value={quotaEdit.value}
                                                        onChange={(e) =>
                                                            setQuotaEdit({
                                                                ...quotaEdit,
                                                                value: e.target.value,
                                                            })
                                                        }
                                                        className="border rounded px-2 py-1 w-20 text-sm"
                                                    />
                                                    <button
                                                        onClick={handleSaveQuota}
                                                        className="text-green-600 text-xs font-bold"
                                                    >
                                                        OK
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setQuotaEdit({
                                                                userId: null,
                                                                value: "",
                                                            })
                                                        }
                                                        className="text-gray-400 text-xs"
                                                    >
                                                        X
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() =>
                                                        setQuotaEdit({
                                                            userId: u.id,
                                                            value: String(u.ai_quota ?? 50),
                                                        })
                                                    }
                                                    className="text-blue-600 hover:underline"
                                                >
                                                    {u.ai_quota ?? 50}
                                                </button>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-right text-gray-500">
                                            {u.ai_usage_count ?? 0}
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <Button
                                                size="sm"
                                                variant={u.role === "admin" ? "ghost" : "mint"}
                                                onClick={() => handleToggleRole(u)}
                                            >
                                                {u.role === "admin"
                                                    ? "Jadikan User"
                                                    : "Jadikan Admin"}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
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
