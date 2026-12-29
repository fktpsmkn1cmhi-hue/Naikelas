import React, { useState } from "react";
import PixelCard from "./PixelCard";
import Badge from "./Badge";
import Button from "./Button";
import Mascot from "./Mascot";
import { CheckBadgeIcon } from "./OfficeIcons";

/**
 * Kartu Persetujuan Manusia–AI (Human-in-the-Loop Gate).
 * Wajib tampil sebelum menyimpan/mengganti roadmap, menerbitkan portofolio, atau mengirim data ke vendor.
 * Tidak ada aksi yang dieksekusi sebelum pengguna menekan Setujui atau Ubah.
 */
export default function AgentApprovalCard({
    request,
    loading = false,
    onApprove,
    onModify,
    onReject,
    modifyPlaceholder = "Tulis penyesuaian sebelum aksi dijalankan...",
}) {
    const [mode, setMode] = useState(null); // null | 'modify' | 'reject'
    const [note, setNote] = useState("");

    if (!request) return null;

    return (
        <PixelCard variant="sticky" animate={false} className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start gap-4">
                <Mascot mood="thinking" size={64} />
                <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Badge tone="blue">Kartu Persetujuan Agen</Badge>
                        <span
                            className="text-xs font-semibold"
                            style={{ color: "var(--stamp-butter-ink)" }}
                        >
                            Belum ada perubahan — menunggu keputusanmu
                        </span>
                    </div>
                    <h3 className="font-pixel text-2xl m-0">{request.title}</h3>
                </div>
            </div>

            {/* 4 Informasi Wajib: Apa yang dilakukan, Alasan, Data yang dipakai, Dampak */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="y2k-subpanel p-3.5 space-y-1">
                    <div className="font-semibold" style={{ color: "var(--cobalt-primary)" }}>
                        Apa yang akan dilakukan
                    </div>
                    <p className="m-0" style={{ color: "var(--stapler-ink)" }}>
                        {request.whatWillBeDone}
                    </p>
                </div>

                <div className="y2k-subpanel p-3.5 space-y-1">
                    <div className="font-semibold" style={{ color: "var(--cobalt-primary)" }}>
                        Alasan Sky
                    </div>
                    <p className="m-0" style={{ color: "var(--stapler-ink)" }}>
                        {request.reason}
                    </p>
                </div>

                <div className="y2k-subpanel p-3.5 space-y-1.5">
                    <div className="font-semibold" style={{ color: "var(--cobalt-primary)" }}>
                        Data yang dipakai
                    </div>
                    <ul
                        className="list-disc pl-5 m-0 space-y-0.5"
                        style={{ color: "var(--stapler-ink)" }}
                    >
                        {(request.dataUsed || []).map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>

                <div className="y2k-subpanel p-3.5 space-y-1">
                    <div className="font-semibold" style={{ color: "var(--stamp-blush-ink)" }}>
                        Dampaknya jika disetujui
                    </div>
                    <p className="m-0" style={{ color: "var(--stapler-ink)" }}>
                        {request.impact}
                    </p>
                </div>
            </div>

            {/* Tombol Keputusan: Setujui, Ubah, Tolak */}
            {mode === null && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <Button
                        variant="primary"
                        size="md"
                        loading={loading}
                        onClick={() =>
                            onApprove(
                                "Pengguna menyetujui rencana Sky setelah meninjau data dan dampaknya.",
                            )
                        }
                    >
                        <span className="inline-flex items-center gap-1.5">
                            <CheckBadgeIcon className="w-4 h-4" />
                            <span>Setujui</span>
                        </span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="md"
                        disabled={loading}
                        onClick={() => setMode("modify")}
                    >
                        Ubah
                    </Button>
                    <Button
                        variant="danger"
                        size="md"
                        disabled={loading}
                        onClick={() => setMode("reject")}
                    >
                        Tolak
                    </Button>
                </div>
            )}

            {mode === "modify" && (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        onModify(note.trim() || "Disesuaikan oleh pengguna");
                    }}
                    className="space-y-2.5"
                >
                    <label
                        className="block text-xs font-semibold"
                        style={{ color: "var(--stapler-ink)" }}
                    >
                        Catatan perubahan sebelum disetujui:
                    </label>
                    <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={modifyPlaceholder}
                        className="y2k-input"
                        required
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" variant="primary" size="sm" loading={loading}>
                            Terapkan dengan Perubahan Ini
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setMode(null)}
                        >
                            Batal
                        </Button>
                    </div>
                </form>
            )}

            {mode === "reject" && (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        onReject(
                            note.trim() ||
                                "Pengguna menolak aksi setelah meninjau kartu persetujuan.",
                        );
                    }}
                    className="space-y-2.5"
                >
                    <label
                        className="block text-xs font-semibold"
                        style={{ color: "var(--stapler-ink)" }}
                    >
                        Alasan menolak (opsional, dicatat di Jejak Kolaborasi):
                    </label>
                    <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Contoh: Belum ingin mengganti roadmap saat ini"
                        className="y2k-input"
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" variant="danger" size="sm" loading={loading}>
                            Konfirmasi Tolak
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setMode(null)}
                        >
                            Batal
                        </Button>
                    </div>
                </form>
            )}
        </PixelCard>
    );
}
