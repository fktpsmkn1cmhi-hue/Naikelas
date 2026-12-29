import React, { useEffect, useRef } from "react";
import PixelWindow from "./PixelWindow";
import Button from "./Button";
import { LogoutIcon } from "./OfficeIcons";

/**
 * Dialog konfirmasi singkat sebelum keluar dari sesi.
 * Aksesibel: role="dialog", aria-modal="true", fokus awal di tombol Batal, tutup dengan Esc.
 */
export default function LogoutConfirmModal({ open, loading = false, onCancel, onConfirm }) {
    const cancelRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        cancelRef.current?.focus();

        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !loading) {
                e.preventDefault();
                onCancel();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, loading, onCancel]);

    if (!open) return null;

    return (
        <div
            className="intro-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
            data-lenis-prevent
            onClick={(e) => {
                if (e.target === e.currentTarget && !loading) onCancel();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="logout-confirm-title"
                aria-describedby="logout-confirm-desc"
                className="intro-dialog-enter w-full max-w-sm"
            >
                <PixelWindow
                    title="konfirmasi_keluar.sys"
                    tone="pink"
                    icon={<LogoutIcon className="w-4 h-4" />}
                    statusLeft="Sesi akan diakhiri"
                    statusRight="Esc untuk batal"
                    bodyClassName="p-5 space-y-4"
                >
                    <div className="space-y-2">
                        <h2 id="logout-confirm-title" className="font-pixel text-2xl m-0">
                            Keluar dari akun sekarang?
                        </h2>
                        <p
                            id="logout-confirm-desc"
                            className="text-sm m-0"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            Kamu perlu masuk lagi untuk melanjutkan survei, roadmap, dan materi
                            belajarmu. Progres yang sudah tersimpan tetap aman.
                        </p>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                        <Button
                            ref={cancelRef}
                            variant="ghost"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            Batal
                        </Button>
                        <Button variant="danger" onClick={onConfirm} loading={loading}>
                            Ya, Keluar
                        </Button>
                    </div>
                </PixelWindow>
            </div>
        </div>
    );
}
