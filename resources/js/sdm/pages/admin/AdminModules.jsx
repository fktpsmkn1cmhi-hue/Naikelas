import React, { useEffect, useRef, useState } from "react";
import { moduleService } from "../../services/moduleService";
import Button from "../../components/Button";
import PlacementQuestionManager from "./PlacementQuestionManager";

const LEVELS = {
    fundamental: "Fundamental (Pemula)",
    medium: "Medium (Intermediate)",
    expert: "Expert",
};

const EMPTY_FORM = {
    field: "",
    level: "fundamental",
    requiresProgramming: false,
    isProgrammingBasic: false,
};

function errorText(err) {
    const first = Object.values(err.errors || {})[0]?.[0];
    return first || err.message || "Terjadi kesalahan.";
}

export default function AdminModules() {
    const [items, setItems] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [file, setFile] = useState(null);
    const [detail, setDetail] = useState(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const fileRef = useRef(null);

    const run = async (action) => {
        setBusy(true);
        setError("");
        setMessage("");
        try {
            await action();
        } catch (err) {
            setError(errorText(err));
        } finally {
            setBusy(false);
        }
    };

    const refresh = async () => setItems(await moduleService.list());

    useEffect(() => {
        run(refresh);
    }, []);

    const handleUpload = (e) => {
        e.preventDefault();
        if (!file) return setError("Pilih file Word terlebih dahulu.");

        run(async () => {
            const body = new FormData();
            body.append("field", form.field);
            body.append("level", form.level);
            body.append("requires_programming", form.requiresProgramming ? "1" : "0");
            body.append("is_programming_basic", form.isProgrammingBasic ? "1" : "0");
            body.append("file", file);

            const created = await moduleService.upload(body);
            setDetail(created);
            setFile(null);
            if (fileRef.current) fileRef.current.value = "";
            setMessage("Modul terbaca. Periksa daftar bab di bawah, lalu publikasikan.");
            await refresh();
        });
    };

    const openDetail = (id) => run(async () => setDetail(await moduleService.show(id)));

    const togglePublish = (item) =>
        run(async () => {
            if (item.status === "terbit") await moduleService.unpublish(item.id);
            else await moduleService.publish(item.id);
            if (detail?.id === item.id) setDetail(await moduleService.show(item.id));
            await refresh();
        });

    const remove = (item) => {
        if (!window.confirm(`Hapus modul "${item.field}" beserta semua babnya?`)) return;
        run(async () => {
            await moduleService.remove(item.id);
            if (detail?.id === item.id) setDetail(null);
            await refresh();
        });
    };

    const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold">Kelola Modul</h2>

            <form
                onSubmit={handleUpload}
                className="bg-white border border-gray-200 rounded p-4 space-y-3"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                        placeholder="Bidang, contoh: Cyber Security"
                        value={form.field}
                        onChange={(e) => set("field", e.target.value)}
                        required
                        minLength={3}
                        className="border rounded px-3 py-2 text-sm"
                    />
                    <select
                        value={form.level}
                        onChange={(e) => set("level", e.target.value)}
                        className="border rounded px-3 py-2 text-sm"
                    >
                        {Object.entries(LEVELS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={form.requiresProgramming}
                        disabled={form.isProgrammingBasic}
                        onChange={(e) => set("requiresProgramming", e.target.checked)}
                    />
                    Butuh dasar pemrograman
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={form.isProgrammingBasic}
                        onChange={(e) =>
                            setForm((prev) => ({
                                ...prev,
                                isProgrammingBasic: e.target.checked,
                                requiresProgramming: false,
                            }))
                        }
                    />
                    Ini modul Dasar Pemrograman
                </label>

                <input
                    ref={fileRef}
                    type="file"
                    accept=".docx"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="text-sm block"
                />
                <p className="text-xs text-gray-500 m-0">
                    Format .docx, maksimal 10 MB. Judul bab memakai Heading 1, subbab Heading 2.
                </p>

                <Button type="submit" size="sm" loading={busy}>
                    Upload Modul
                </Button>
            </form>

            {error && <p className="text-red-600 text-sm">{error}</p>}
            {message && <p className="text-green-700 text-sm">{message}</p>}

            <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 bg-white">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="text-left px-3 py-2">Bidang</th>
                            <th className="text-left px-3 py-2">Tingkat</th>
                            <th className="text-center px-3 py-2">Bab</th>
                            <th className="text-center px-3 py-2">Status</th>
                            <th className="text-center px-3 py-2">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-3 py-4 text-center text-gray-500">
                                    Belum ada modul.
                                </td>
                            </tr>
                        )}
                        {items.map((item) => (
                            <tr key={item.id} className="border-t border-gray-100">
                                <td className="px-3 py-2">
                                    {item.field}
                                    <div className="text-xs text-gray-500">
                                        {item.original_filename}
                                    </div>
                                </td>
                                <td className="px-3 py-2">{LEVELS[item.level]}</td>
                                <td className="px-3 py-2 text-center">{item.chapters_count}</td>
                                <td className="px-3 py-2 text-center">{item.status}</td>
                                <td className="px-3 py-2 text-center space-x-1">
                                    <Button size="sm" variant="ghost" onClick={() => openDetail(item.id)}>
                                        Lihat Bab
                                    </Button>
                                    <Button size="sm" disabled={busy} onClick={() => togglePublish(item)}>
                                        {item.status === "terbit" ? "Tarik" : "Publikasikan"}
                                    </Button>
                                    <Button size="sm" variant="danger" disabled={busy} onClick={() => remove(item)}>
                                        Hapus
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {detail && (
                <div className="bg-white border border-gray-200 rounded p-4 space-y-2">
                    <h3 className="font-bold">
                        {detail.field} - {LEVELS[detail.level]}
                    </h3>
                    {detail.chapters.map((chapter) => (
                        <details key={chapter.id} className="border rounded px-3 py-2">
                            <summary className="cursor-pointer text-sm font-semibold">
                                {chapter.order_index}. {chapter.title}
                            </summary>
                            <p className="text-sm whitespace-pre-line mt-2">{chapter.content}</p>
                        </details>
                    ))}
                </div>
            )}

            <PlacementQuestionManager />
        </div>
    );
}
