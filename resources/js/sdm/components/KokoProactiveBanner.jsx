import React, { useState } from "react";
import Mascot from "./Mascot";
import Button from "./Button";
import PixelCard from "./PixelCard";
import Badge from "./Badge";

/**
 * Komponen Sky Proaktif (Human-AI Collaboration).
 * Sky mengamati & memberi usulan; pengguna selalu memutuskan: Terima, Ubah, atau Tolak.
 */
export default function KokoProactiveBanner({
    title,
    observation,
    suggestion,
    extraDetail,
    onAccept,
    onModify,
    onReject,
    modifyPlaceholder = "Tulis penyesuaian yang kamu inginkan...",
}) {
    const [mode, setMode] = useState(null); // null | 'modify' | 'reject'
    const [note, setNote] = useState("");

    return (
        <PixelCard variant="sticky" animate={false} className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start gap-4">
                <Mascot mood="thinking" size={64} />
                <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Badge tone="blue">Usulan Proaktif Sky</Badge>
                        <span
                            className="text-xs font-semibold"
                            style={{ color: "var(--stamp-butter-ink)" }}
                        >
                            Keputusan ada di tanganmu
                        </span>
                    </div>
                    <h3 className="font-pixel text-xl m-0">{title}</h3>
                    <p className="text-xs sm:text-sm m-0" style={{ color: "var(--stapler-ink)" }}>
                        {observation}
                    </p>
                    <p
                        className="text-xs sm:text-sm font-semibold m-0"
                        style={{ color: "var(--stamp-butter-ink)" }}
                    >
                        Saran Sky: {suggestion}
                    </p>
                    {extraDetail && (
                        <div
                            className="y2k-subpanel p-3 mt-2 text-xs sm:text-sm"
                            style={{ color: "var(--stapler-ink)" }}
                        >
                            {extraDetail}
                        </div>
                    )}
                </div>
            </div>

            {mode === null && (
                <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onAccept("Disetujui langsung sesuai saran Sky")}
                    >
                        Terima Saran
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setMode("modify")}>
                        Ubah Dulu
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setMode("reject")}>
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
                        Bagaimana kamu ingin mengubah usulan Sky?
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
                        <Button type="submit" variant="primary" size="sm">
                            Terapkan Perubahan Saya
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
                        onReject(note.trim() || "Pengguna memilih tetap dengan rencana saat ini");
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
                        placeholder="Contoh: Jadwal sekarang masih nyaman untukku"
                        className="y2k-input"
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" variant="danger" size="sm">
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
