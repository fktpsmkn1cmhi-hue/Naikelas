import React, { useEffect, useState } from "react";
import { videoMaterialService } from "../../services/videoMaterialService";
import VideoMaterialPlayer from "../../components/VideoMaterialPlayer";
import ModuleVideoPanel from "../../components/ModuleVideoPanel";
import PixelCard from "../../components/PixelCard";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import { LoadingState, ErrorState, EmptyState } from "../../components/StateFeedback";

const STATUS_BADGE = {
    diproses: { label: "Diproses", tone: "butter" },
    draf: { label: "Draf (Siap Pratinjau)", tone: "blue" },
    terbit: { label: "Terbit", tone: "mint" },
    gagal: { label: "Gagal", tone: "blush" },
};

export default function AdminVideoMaterials() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [title, setTitle] = useState("");
    const [sourceContent, setSourceContent] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState("");

    const [previewItem, setPreviewItem] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const loadList = async (silent = false) => {
        if (!silent) setLoading(true);
        setError("");
        try {
            const list = await videoMaterialService.adminList();
            setItems(list);
            if (previewItem) {
                const updated = list.find((m) => m.id === previewItem.id);
                if (updated) setPreviewItem(updated);
            }
        } catch (err) {
            if (!silent) setError(err.message || "Gagal memuat daftar video materi.");
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        loadList(false);
    }, []);

    // Auto-polling tiap 4 detik selama masih ada materi berstatus 'diproses'
    useEffect(() => {
        const hasProcessing = items.some((item) => item.status === "diproses");
        if (!hasProcessing) return undefined;

        const timer = setInterval(() => {
            loadList(true);
        }, 4000);

        return () => clearInterval(timer);
    }, [items, previewItem?.id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !sourceContent.trim()) return;

        setSubmitting(true);
        setFeedback("");
        setError("");
        try {
            const res = await videoMaterialService.adminCreate({
                title: title.trim(),
                source_content: sourceContent.trim(),
            });
            setTitle("");
            setSourceContent("");
            setFeedback(res.message || "Materi masuk antrean pembuatan.");
            await loadList(true);
        } catch (err) {
            setError(err.message || "Gagal mengirim materi.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleAction = async (id, actionFn, fallbackMsg) => {
        setBusyId(id);
        setFeedback("");
        setError("");
        try {
            const res = await actionFn(id);
            setFeedback(res.message || fallbackMsg);
            await loadList(true);
        } catch (err) {
            setError(err.message || "Gagal menjalankan aksi.");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h2
                    className="font-pixel text-2xl sm:text-3xl m-0"
                    style={{ color: "var(--stapler-ink)" }}
                >
                    Video Materi Otomatis (Admin)
                </h2>
                <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                    Masukkan judul dan isi materi. Queue akan membuat naskah (Hermes), ilustrasi
                    pixel (FLUX), dan suara narasi (Gemini TTS) secara otomatis.
                </p>
            </div>

            {/* Buat video dari bab modul: saran sekali klik atau ketik perintah */}
            <ModuleVideoPanel onCreated={() => loadList(true)} />

            <details>
                <summary className="cursor-pointer text-sm font-semibold mb-3">
                    Buat manual (tanpa modul)
                </summary>
                {/* Form Input Materi Baru */}
                <PixelCard variant="paper" animate={false} className="space-y-4">
                    <h3 className="font-pixel text-xl m-0">Buat Video Materi Baru</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label htmlFor="vm-title" className="block text-sm font-semibold">
                                Judul Materi
                            </label>
                            <input
                                id="vm-title"
                                type="text"
                                required
                                minLength={3}
                                maxLength={200}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Contoh: Dasar Struktur HTML untuk Pemula"
                                className="y2k-input w-full"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="vm-content" className="block text-sm font-semibold">
                                Isi Materi (akan dipecah otomatis menjadi beberapa bagian video)
                            </label>
                            <textarea
                                id="vm-content"
                                rows={5}
                                required
                                minLength={20}
                                value={sourceContent}
                                onChange={(e) => setSourceContent(e.target.value)}
                                placeholder="Tulis poin-poin materi atau ringkasan pelajaran yang ingin dijadikan video interaktif..."
                                className="y2k-input w-full"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <Button type="submit" variant="primary" loading={submitting}>
                                Buat Video Materi (Queue)
                            </Button>
                            <span className="text-xs" style={{ color: "var(--pencil-tertiary)" }}>
                                Pastikan worker <code>php artisan queue:work</code> sedang berjalan.
                            </span>
                        </div>
                    </form>
                </PixelCard>
            </details>

            {feedback && (
                <div
                    role="status"
                    className="y2k-panel p-3.5 text-sm font-medium"
                    style={{ backgroundColor: "var(--cobalt-tint)", color: "var(--cobalt-ink)" }}
                >
                    {feedback}
                </div>
            )}

            {error && <ErrorState message={error} onRetry={() => loadList(false)} />}

            {/* Area Pratinjau Video */}
            {previewItem && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <h3 className="font-pixel text-xl m-0">Pratinjau: {previewItem.title}</h3>
                        <div className="flex items-center gap-2">
                            {previewItem.status === "draf" && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    loading={busyId === previewItem.id}
                                    onClick={() =>
                                        handleAction(
                                            previewItem.id,
                                            videoMaterialService.adminPublish,
                                            "Materi diterbitkan.",
                                        )
                                    }
                                >
                                    Terbitkan Sekarang
                                </Button>
                            )}
                            <Button variant="ghost" size="sm" onClick={() => setPreviewItem(null)}>
                                Tutup Pratinjau
                            </Button>
                        </div>
                    </div>
                    <VideoMaterialPlayer material={previewItem} />
                </div>
            )}

            {/* Daftar Video Materi */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="font-pixel text-xl m-0">Daftar Video Materi ({items.length})</h3>
                    <Button variant="ghost" size="sm" onClick={() => loadList(false)}>
                        Muat Ulang
                    </Button>
                </div>

                {loading ? (
                    <LoadingState message="Memuat daftar video materi..." />
                ) : items.length === 0 ? (
                    <EmptyState
                        title="Belum ada video materi"
                        description="Isi form di atas untuk membuat video materi pertama dengan Hermes, FLUX, dan Gemini TTS."
                    />
                ) : (
                    <div className="space-y-3">
                        {items.map((item) => {
                            const meta = STATUS_BADGE[item.status] || STATUS_BADGE.draf;
                            const segDone = item.completed_segments || 0;
                            const segTotal = item.total_segments || item.segments?.length || 0;

                            return (
                                <PixelCard
                                    key={item.id}
                                    variant="paper"
                                    animate={false}
                                    className="space-y-3"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h4 className="font-pixel text-lg m-0">
                                                    {item.title}
                                                </h4>
                                                <Badge tone={meta.tone}>{meta.label}</Badge>
                                                {segTotal > 0 && (
                                                    <Badge tone="neutral" className="tabular-nums">
                                                        {segDone}/{segTotal} bagian jadi
                                                    </Badge>
                                                )}
                                            </div>
                                            {item.error_message && (
                                                <p
                                                    className="text-xs m-0"
                                                    style={{ color: "var(--stamp-blush-ink)" }}
                                                >
                                                    Catatan proses: {item.error_message}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {segDone > 0 && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setPreviewItem(item)}
                                                >
                                                    Pratinjau
                                                </Button>
                                            )}

                                            {item.status === "gagal" && (
                                                <Button
                                                    variant="primary"
                                                    size="sm"
                                                    loading={busyId === item.id}
                                                    onClick={() =>
                                                        handleAction(
                                                            item.id,
                                                            videoMaterialService.adminRetry,
                                                            "Proses dilanjutkan.",
                                                        )
                                                    }
                                                >
                                                    Lanjutkan Proses
                                                </Button>
                                            )}

                                            {item.status === "draf" && (
                                                <Button
                                                    variant="primary"
                                                    size="sm"
                                                    loading={busyId === item.id}
                                                    onClick={() =>
                                                        handleAction(
                                                            item.id,
                                                            videoMaterialService.adminPublish,
                                                            "Materi diterbitkan.",
                                                        )
                                                    }
                                                >
                                                    Terbitkan
                                                </Button>
                                            )}

                                            {item.status === "terbit" && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    loading={busyId === item.id}
                                                    onClick={() =>
                                                        handleAction(
                                                            item.id,
                                                            videoMaterialService.adminUnpublish,
                                                            "Dikembalikan ke draf.",
                                                        )
                                                    }
                                                >
                                                    Tarik ke Draf
                                                </Button>
                                            )}

                                            <Button
                                                variant="danger"
                                                size="sm"
                                                loading={busyId === item.id}
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            `Hapus video materi "${item.title}" beserta asetnya?`,
                                                        )
                                                    ) {
                                                        if (previewItem?.id === item.id)
                                                            setPreviewItem(null);
                                                        handleAction(
                                                            item.id,
                                                            videoMaterialService.adminDelete,
                                                            "Materi dihapus.",
                                                        );
                                                    }
                                                }}
                                            >
                                                Hapus
                                            </Button>
                                        </div>
                                    </div>
                                </PixelCard>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
