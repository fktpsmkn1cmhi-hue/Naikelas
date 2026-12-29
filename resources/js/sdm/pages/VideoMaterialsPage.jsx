import React, { useEffect, useState } from "react";
import { videoMaterialService } from "../services/videoMaterialService";
import VideoMaterialPlayer from "../components/VideoMaterialPlayer";
import PixelCard from "../components/PixelCard";
import SplitHeading from "../components/SplitHeading";
import Badge from "../components/Badge";
import Button from "../components/Button";
import { LoadingState, EmptyState, ErrorState } from "../components/StateFeedback";

/**
 * Halaman pemutar Video Materi untuk pengguna.
 * Hanya membaca materi berstatus 'terbit' dan tidak pernah memicu AI.
 */
export default function VideoMaterialsPage() {
    const [items, setItems] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPublished = async () => {
        setLoading(true);
        setError("");
        try {
            const list = await videoMaterialService.listPublished();
            setItems(list);
            if (list.length > 0 && !selectedId) {
                setSelectedId(list[0].id);
            }
        } catch (err) {
            setError(err.message || "Gagal memuat video materi.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPublished();
    }, []);

    const activeMaterial = items.find((item) => item.id === selectedId) || items[0] || null;

    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <SplitHeading as="h1" immediate className="font-pixel text-2xl sm:text-3xl m-0">
                    Video Materi Interaktif Sky
                </SplitHeading>
                <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                    Pilih materi yang sudah diterbitkan admin, lalu tekan Putar untuk belajar
                    bersama narasi suara dan ilustrasi pixel.
                </p>
            </div>

            {loading ? (
                <LoadingState message="Menyiapkan daftar video materi terbit..." />
            ) : error ? (
                <ErrorState message={error} onRetry={loadPublished} />
            ) : items.length === 0 ? (
                <EmptyState
                    title="Belum ada video materi yang diterbitkan"
                    description="Admin belum menerbitkan video materi baru. Cek kembali sebentar lagi ya."
                />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Pemutar Utama */}
                    <div className="lg:col-span-8">
                        <VideoMaterialPlayer material={activeMaterial} />
                    </div>

                    {/* Daftar Video Terbit */}
                    <div className="lg:col-span-4 space-y-3">
                        <h2 className="font-pixel text-xl m-0">Daftar Materi ({items.length})</h2>
                        {items.map((item) => {
                            const isSelected = activeMaterial?.id === item.id;
                            return (
                                <PixelCard
                                    key={item.id}
                                    variant={isSelected ? "blue" : "paper"}
                                    animate={false}
                                    className="space-y-2"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-pixel text-lg m-0 leading-snug">
                                            {item.title}
                                        </h3>
                                        <Badge tone="mint" className="tabular-nums shrink-0">
                                            {item.segments?.length || 0} bagian
                                        </Badge>
                                    </div>
                                    <Button
                                        variant={isSelected ? "primary" : "ghost"}
                                        size="sm"
                                        fullWidth
                                        onClick={() => setSelectedId(item.id)}
                                    >
                                        {isSelected ? "Sedang Dipilih" : "Tonton Materi"}
                                    </Button>
                                </PixelCard>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
