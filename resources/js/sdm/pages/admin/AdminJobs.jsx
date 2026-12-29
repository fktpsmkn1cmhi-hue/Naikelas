import React, { useEffect, useState, useCallback } from "react";
import { adminService } from "../../services/adminService";
import Button from "../../components/Button";

const TRACKS = [
    "Web & Aplikasi Digital",
    "Administrasi Kantor & Data",
    "Desain Grafis & Konten Sosial Media",
    "Customer Service & Operasional Bisnis",
];

const TYPES = ["Penuh waktu", "Kontrak", "Magang"];

const EMPTY_FORM = {
    title: "",
    company: "",
    location: "",
    type: "Penuh waktu",
    track: TRACKS[0],
    salary: "",
    description: "",
};

export default function AdminJobs() {
    const [data, setData] = useState(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");

    const fetchJobs = useCallback(() => {
        setLoading(true);
        adminService
            .getJobs({ page })
            .then(setData)
            .finally(() => setLoading(false));
    }, [page]);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            if (editId) {
                await adminService.updateJob(editId, form);
            } else {
                await adminService.createJob(form);
            }
            setForm(EMPTY_FORM);
            setEditId(null);
            setShowForm(false);
            fetchJobs();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEdit = (job) => {
        setForm({
            title: job.title,
            company: job.company,
            location: job.location,
            type: job.type,
            track: job.track,
            salary: job.salary || "",
            description: job.description || "",
        });
        setEditId(job.id);
        setShowForm(true);
    };

    const handleDelete = async (jobId) => {
        await adminService.deleteJob(jobId);
        fetchJobs();
    };

    const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--y2k-text,#3a3a5c)]">
                    Kelola Lowongan
                </h2>
                <Button
                    size="sm"
                    onClick={() => {
                        setForm(EMPTY_FORM);
                        setEditId(null);
                        setShowForm(!showForm);
                    }}
                >
                    {showForm ? "Tutup Form" : "Tambah Lowongan"}
                </Button>
            </div>

            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-white border border-gray-200 rounded p-4 mb-4 space-y-3"
                >
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                            placeholder="Judul lowongan"
                            value={form.title}
                            onChange={handleChange("title")}
                            required
                            className="border rounded px-3 py-2 text-sm"
                        />
                        <input
                            placeholder="Nama perusahaan"
                            value={form.company}
                            onChange={handleChange("company")}
                            required
                            className="border rounded px-3 py-2 text-sm"
                        />
                        <input
                            placeholder="Lokasi"
                            value={form.location}
                            onChange={handleChange("location")}
                            required
                            className="border rounded px-3 py-2 text-sm"
                        />
                        <input
                            placeholder="Gaji (opsional)"
                            value={form.salary}
                            onChange={handleChange("salary")}
                            className="border rounded px-3 py-2 text-sm"
                        />
                        <select
                            value={form.track}
                            onChange={handleChange("track")}
                            className="border rounded px-3 py-2 text-sm"
                        >
                            {TRACKS.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                        <select
                            value={form.type}
                            onChange={handleChange("type")}
                            className="border rounded px-3 py-2 text-sm"
                        >
                            {TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </div>
                    <textarea
                        placeholder="Deskripsi (opsional)"
                        value={form.description}
                        onChange={handleChange("description")}
                        rows={2}
                        className="border rounded px-3 py-2 text-sm w-full"
                    />
                    <Button type="submit" size="sm">
                        {editId ? "Simpan Perubahan" : "Tambah"}
                    </Button>
                </form>
            )}

            {loading ? (
                <p className="text-gray-500">Memuat...</p>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm border border-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left px-3 py-2">Judul</th>
                                    <th className="text-left px-3 py-2">Perusahaan</th>
                                    <th className="text-left px-3 py-2">Lokasi</th>
                                    <th className="text-left px-3 py-2">Track</th>
                                    <th className="text-center px-3 py-2">Aktif</th>
                                    <th className="text-center px-3 py-2">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.data?.map((job) => (
                                    <tr
                                        key={job.id}
                                        className="border-t border-gray-100 hover:bg-gray-50"
                                    >
                                        <td className="px-3 py-2">{job.title}</td>
                                        <td className="px-3 py-2 text-gray-500">{job.company}</td>
                                        <td className="px-3 py-2 text-gray-500">{job.location}</td>
                                        <td className="px-3 py-2 text-xs">{job.track}</td>
                                        <td className="px-3 py-2 text-center">
                                            {job.is_active ? "Ya" : "Tidak"}
                                        </td>
                                        <td className="px-3 py-2 text-center space-x-1">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleEdit(job)}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="danger"
                                                onClick={() => handleDelete(job.id)}
                                            >
                                                Hapus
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
