import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import PixelWindow from "../components/PixelWindow";
import PixelCard from "../components/PixelCard";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Mascot from "../components/Mascot";
import SplitHeading from "../components/SplitHeading";
import { StickyNoteIcon, LockIcon, BriefcaseIcon, DocumentIcon } from "../components/OfficeIcons";

export default function PortfolioPage() {
    const { progress } = useApp();
    const navigate = useNavigate();

    const totalItems = (progress.roadmap?.levels?.length || 5) * 4;
    const completedCount = progress.completedMaterialIds.length;
    const allMaterialsDone = totalItems > 0 && completedCount >= totalItems;
    const passedQuiz = Boolean(progress.validationResult?.passed);
    const isUnlocked = allMaterialsDone && passedQuiz;

    const missingRequirements = [];
    if (!progress.roadmap) {
        missingRequirements.push("Belum menyelesaikan Survei AI (Tahap 1) dan menyetujui Roadmap.");
    }
    if (!allMaterialsDone) {
        missingRequirements.push(
            `Materi 5 level belum tuntas: baru selesai ${completedCount} dari ${totalItems} item.`,
        );
    }
    if (!passedQuiz) {
        missingRequirements.push(
            progress.validationResult
                ? `Uji Kompetensi belum lulus (skor terakhir ${progress.validationResult.score}%, minimal 70%).`
                : "Belum mengerjakan Uji Kompetensi di Tahap 5 (minimal skor 70%).",
        );
    }

    const portfolioItems = progress.portfolioItems || [];
    const exerciseArtifacts = Object.values(progress.exerciseNotes || {});

    return (
        <div className="space-y-6">
            <PixelWindow
                title="portofolio_karya.dir"
                tone="butter"
                icon={<StickyNoteIcon className="w-4 h-4" />}
                statusLeft={isUnlocked ? `${portfolioItems.length} proyek tersimpan` : "Terkunci"}
                statusRight="Opsional untuk Lowongan"
            >
                <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1">
                        <SplitHeading
                            as="h1"
                            immediate
                            className="font-pixel text-2xl sm:text-3xl m-0"
                        >
                            Portofolio & Bahan Latihan
                        </SplitHeading>
                        <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                            Kumpulan proyek portofolio dan catatan latihan tiap level yang kamu
                            susun bersama Sky.
                        </p>
                    </div>
                    {isUnlocked && (
                        <Button variant="primary" size="md" onClick={() => navigate("/next-steps")}>
                            + Buat Proyek Portofolio
                        </Button>
                    )}
                </div>

                {!isUnlocked ? (
                    <PixelCard variant="pink" animate={false} className="space-y-4 p-5 sm:p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            <Mascot mood="thinking" size={76} />
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                    <LockIcon className="w-5 h-5" />
                                    <h2 className="font-pixel text-2xl m-0">
                                        Halaman Portofolio Masih Terkunci
                                    </h2>
                                </div>
                                <p className="text-sm m-0">
                                    Selesaikan syarat berikut terlebih dahulu untuk mulai
                                    menerbitkan portofolio:
                                </p>
                            </div>
                        </div>

                        <ul
                            className="y2k-subpanel p-4 list-disc pl-8 space-y-1.5 text-sm m-0"
                            style={{ color: "var(--stapler-ink)" }}
                        >
                            {missingRequirements.map((req) => (
                                <li key={req}>{req}</li>
                            ))}
                        </ul>

                        <div className="flex flex-wrap gap-2.5">
                            {!allMaterialsDone ? (
                                <Button variant="primary" onClick={() => navigate("/materials")}>
                                    Lanjutkan Materi 5 Level
                                </Button>
                            ) : (
                                <Button variant="primary" onClick={() => navigate("/validation-2")}>
                                    Kerjakan Uji Kompetensi
                                </Button>
                            )}
                            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
                                Kembali ke Dashboard
                            </Button>
                        </div>
                    </PixelCard>
                ) : (
                    <div className="space-y-6">
                        {/* Daftar Proyek Portofolio */}
                        {portfolioItems.length === 0 ? (
                            <PixelCard
                                variant="cream"
                                animate={false}
                                className="text-center space-y-3 p-6"
                            >
                                <Mascot mood="greeting" size={72} />
                                <h2 className="font-pixel text-2xl m-0">
                                    Belum ada proyek portofolio tersimpan
                                </h2>
                                <p
                                    className="text-sm max-w-md mx-auto m-0"
                                    style={{ color: "var(--graphite-secondary)" }}
                                >
                                    Buka halaman Pilih Langkah untuk mengirim tautan atau gambar
                                    proyek kecilmu dan dapatkan masukan serta draf deskripsi dari
                                    Sky.
                                </p>
                                <div className="flex justify-center gap-2.5 pt-1 flex-wrap">
                                    <Button
                                        variant="primary"
                                        onClick={() => navigate("/next-steps")}
                                    >
                                        Mulai Bikin Portofolio
                                    </Button>
                                    <Button variant="mint" onClick={() => navigate("/jobs")}>
                                        <span className="inline-flex items-center gap-1.5">
                                            <BriefcaseIcon className="w-4 h-4" />
                                            <span>Lihat Lowongan (Tanpa Portofolio)</span>
                                        </span>
                                    </Button>
                                </div>
                            </PixelCard>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {portfolioItems.map((item, idx) => (
                                    <PixelCard
                                        key={item.id}
                                        variant="paper"
                                        interactive
                                        staggerIndex={idx}
                                        className="space-y-3"
                                    >
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                            <Badge tone="blue">{item.trackName}</Badge>
                                            <Badge tone="neutral">
                                                {item.artifactType === "image"
                                                    ? "Gambar Karya"
                                                    : "Tautan Proyek"}
                                            </Badge>
                                        </div>
                                        <h3 className="font-pixel text-xl m-0">{item.title}</h3>
                                        <p
                                            className="text-sm m-0"
                                            style={{ color: "var(--graphite-secondary)" }}
                                        >
                                            {item.description}
                                        </p>
                                        <div
                                            className="y2k-subpanel p-2.5 text-xs break-all"
                                            style={{ color: "var(--cobalt-ink)" }}
                                        >
                                            <strong>Bukti karya:</strong> {item.artifactUrl}
                                        </div>
                                    </PixelCard>
                                ))}
                            </div>
                        )}

                        {/* Bahan Latihan Tersimpan dari Level 1–5 */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <DocumentIcon className="w-5 h-5" />
                                <h2 className="font-pixel text-xl m-0">
                                    Bahan Latihan Tersimpan dari Materi Level 1–5 (
                                    {exerciseArtifacts.length})
                                </h2>
                            </div>
                            {exerciseArtifacts.length === 0 ? (
                                <p
                                    className="text-sm m-0"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    Belum ada catatan latihan yang disimpan di halaman Materi.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {exerciseArtifacts.map((ex, idx) => (
                                        <PixelCard
                                            key={`${ex.levelNumber}-${idx}`}
                                            variant="cream"
                                            animate={false}
                                            className="space-y-1.5"
                                        >
                                            <div className="font-pixel text-lg">{ex.title}</div>
                                            <p
                                                className="text-xs sm:text-sm m-0"
                                                style={{ color: "var(--graphite-secondary)" }}
                                            >
                                                {ex.note}
                                            </p>
                                            {ex.link && (
                                                <div
                                                    className="text-xs break-all"
                                                    style={{ color: "var(--cobalt-ink)" }}
                                                >
                                                    Berkas/Tautan: {ex.link}
                                                </div>
                                            )}
                                        </PixelCard>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </PixelWindow>
        </div>
    );
}
