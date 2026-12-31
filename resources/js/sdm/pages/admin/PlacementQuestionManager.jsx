import React, { useEffect, useState } from "react";
import { placementService } from "../../services/placementService";
import Button from "../../components/Button";

const CATEGORIES = {
    programming_basic: "Dasar Pemrograman (Pemula Menolak)",
    intermediate: "Tes Penempatan Intermediate",
    expert: "Tes Penempatan Expert",
};

const EMPTY_Q = {
    category: "programming_basic",
    field: "",
    question: "",
    opt0: "",
    opt1: "",
    opt2: "",
    opt3: "",
    correct_index: 0,
};

export default function PlacementQuestionManager() {
    const [questions, setQuestions] = useState([]);
    const [filterCat, setFilterCat] = useState("");
    const [form, setForm] = useState(EMPTY_Q);
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState("");
    const [err, setErr] = useState("");

    const load = async (cat = filterCat) => {
        setBusy(true);
        setErr("");
        try {
            const list = await placementService.adminListQuestions(cat ? { category: cat } : {});
            setQuestions(list);
        } catch (e) {
            setErr(e.message || "Gagal memuat bank soal tes.");
        } finally {
            setBusy(false);
        }
    };

    useEffect(() => {
        load("");
    }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr("");
        setMsg("");
        try {
            const options = [form.opt0, form.opt1, form.opt2, form.opt3]
                .map((s) => s.trim())
                .filter(Boolean);
            if (options.length < 2) {
                setErr("Minimal isi 2 pilihan jawaban.");
                setBusy(false);
                return;
            }
            await placementService.adminCreateQuestion({
                category: form.category,
                field: form.field.trim() || null,
                question: form.question.trim(),
                options,
                correct_index: Number(form.correct_index),
            });
            setForm((prev) => ({ ...EMPTY_Q, category: prev.category, field: prev.field }));
            setMsg("Soal tes berhasil ditambahkan.");
            await load(filterCat);
        } catch (e) {
            setErr(e.message || "Gagal menyimpan soal tes.");
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Hapus soal tes ini?")) return;
        setBusy(true);
        setErr("");
        try {
            await placementService.adminDeleteQuestion(id);
            await load(filterCat);
        } catch (e) {
            setErr(e.message || "Gagal menghapus soal.");
        } finally {
            setBusy(false);
        }
    };

    const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

    return (
        <section className="pt-6 border-t border-gray-200 space-y-4">
            <div>
                <h2 className="text-xl font-bold m-0">Bank Soal Tes Penempatan (Maks 5 Soal/Tes)</h2>
                <p className="text-xs text-gray-600 m-0 mt-1">
                    Soal dibuat admin dan dinilai langsung oleh kode (lulus jika benar minimal 4 dari 5 soal, tanpa AI). Kosongkan kolom Bidang agar berlaku umum untuk semua bidang.
                </p>
            </div>

            <form
                onSubmit={handleAdd}
                className="bg-white border border-gray-200 rounded p-4 space-y-3"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <select
                        value={form.category}
                        onChange={(e) => set("category", e.target.value)}
                        className="border rounded px-3 py-2 text-sm"
                    >
                        {Object.entries(CATEGORIES).map(([k, label]) => (
                            <option key={k} value={k}>
                                {label}
                            </option>
                        ))}
                    </select>
                    <input
                        placeholder="Bidang khusus (opsional, kosongkan = umum)"
                        value={form.field}
                        onChange={(e) => set("field", e.target.value)}
                        className="border rounded px-3 py-2 text-sm"
                    />
                </div>

                <textarea
                    rows={2}
                    required
                    minLength={8}
                    placeholder="Tulis pertanyaan tes..."
                    value={form.question}
                    onChange={(e) => set("question", e.target.value)}
                    className="border rounded px-3 py-2 text-sm w-full"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                        required
                        placeholder="Pilihan A"
                        value={form.opt0}
                        onChange={(e) => set("opt0", e.target.value)}
                        className="border rounded px-3 py-2 text-sm"
                    />
                    <input
                        required
                        placeholder="Pilihan B"
                        value={form.opt1}
                        onChange={(e) => set("opt1", e.target.value)}
                        className="border rounded px-3 py-2 text-sm"
                    />
                    <input
                        placeholder="Pilihan C"
                        value={form.opt2}
                        onChange={(e) => set("opt2", e.target.value)}
                        className="border rounded px-3 py-2 text-sm"
                    />
                    <input
                        placeholder="Pilihan D"
                        value={form.opt3}
                        onChange={(e) => set("opt3", e.target.value)}
                        className="border rounded px-3 py-2 text-sm"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <label className="text-sm font-medium flex items-center gap-2">
                        Jawaban benar:
                        <select
                            value={form.correct_index}
                            onChange={(e) => set("correct_index", Number(e.target.value))}
                            className="border rounded px-2 py-1.5 text-sm"
                        >
                            <option value={0}>Pilihan A</option>
                            <option value={1}>Pilihan B</option>
                            <option value={2}>Pilihan C</option>
                            <option value={3}>Pilihan D</option>
                        </select>
                    </label>
                    <Button type="submit" size="sm" loading={busy}>
                        Tambah Soal Tes
                    </Button>
                </div>
            </form>

            {err && <p className="text-red-600 text-sm">{err}</p>}
            {msg && <p className="text-green-700 text-sm">{msg}</p>}

            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-gray-600">Filter kategori:</span>
                <select
                    value={filterCat}
                    onChange={(e) => {
                        setFilterCat(e.target.value);
                        load(e.target.value);
                    }}
                    className="border rounded px-2.5 py-1.5 text-xs bg-white"
                >
                    <option value="">Semua Kategori ({questions.length})</option>
                    {Object.entries(CATEGORIES).map(([k, label]) => (
                        <option key={k} value={k}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="space-y-2">
                {questions.length === 0 ? (
                    <p className="text-sm text-gray-500">Belum ada soal tes untuk filter ini.</p>
                ) : (
                    questions.map((q) => (
                        <div
                            key={q.id}
                            className="bg-white border border-gray-200 rounded p-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                        >
                            <div className="space-y-1 text-sm">
                                <div className="text-xs text-gray-500">
                                    <strong>{CATEGORIES[q.category] || q.category}</strong>
                                    {q.field ? ` • Bidang: ${q.field}` : " • Umum"}
                                </div>
                                <p className="font-semibold m-0">{q.question}</p>
                                <ol className="list-none p-0 m-0 text-xs text-gray-700 space-y-0.5">
                                    {(q.options || []).map((opt, idx) => (
                                        <li
                                            key={idx}
                                            className={idx === q.correct_index ? "font-bold text-green-700" : ""}
                                        >
                                            {String.fromCharCode(65 + idx)}. {opt}{" "}
                                            {idx === q.correct_index ? "(Benar)" : ""}
                                        </li>
                                    ))}
                                </ol>
                            </div>
                            <Button
                                size="sm"
                                variant="danger"
                                disabled={busy}
                                onClick={() => handleDelete(q.id)}
                            >
                                Hapus
                            </Button>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
