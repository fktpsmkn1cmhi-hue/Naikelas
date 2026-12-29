import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { portfolioService } from "../services/portfolioService";
import { agentService } from "../services/agentService";
import { DEEP_DIVE_MODULES } from "../mocks/mockData";
import PixelWindow from "../components/PixelWindow";
import PixelCard from "../components/PixelCard";
import Stepper from "../components/Stepper";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Mascot from "../components/Mascot";
import SplitHeading from "../components/SplitHeading";
import AgentApprovalCard from "../components/AgentApprovalCard";
import { EmptyState, LoadingState, ErrorState } from "../components/StateFeedback";
import {
    FolderIcon,
    StickyNoteIcon,
    DocumentIcon,
    BriefcaseIcon,
    CheckBadgeIcon,
} from "../components/OfficeIcons";

export default function NextStepsPage() {
    const {
        progress,
        selectNextStep,
        addPortfolioItem,
        toggleDeepDiveCompleted,
        archiveCurrentTrackForNewSurvey,
        recordCollaboration,
    } = useApp();
    const navigate = useNavigate();

    const passedQuiz = Boolean(progress.validationResult?.passed);
    const trackName = progress.roadmap?.trackName || "Web & Aplikasi Digital";
    const activeChoice = progress.selectedNextStep || "portfolio";

    // State untuk opsi (a) Bikin Portofolio
    const [suggestion, setSuggestion] = useState(null);
    const [loadingSuggestion, setLoadingSuggestion] = useState(false);
    const [projectTitle, setProjectTitle] = useState("");
    const [artifactType, setArtifactType] = useState("link"); // 'link' | 'image'
    const [artifactUrl, setArtifactUrl] = useState("");
    const [reviewing, setReviewing] = useState(false);
    const [reviewResult, setReviewResult] = useState(null); // { feedback, draftDescription }
    const [editableDesc, setEditableDesc] = useState("");
    const [savingPortfolio, setSavingPortfolio] = useState(false);
    const [pendingPortfolioApproval, setPendingPortfolioApproval] = useState(null);
    const [portfolioError, setPortfolioError] = useState("");
    const [portfolioSuccess, setPortfolioSuccess] = useState("");

    const exerciseList = Object.values(progress.exerciseNotes || {});
    const deepDiveList =
        DEEP_DIVE_MODULES[trackName] || DEEP_DIVE_MODULES["Web & Aplikasi Digital"];

    useEffect(() => {
        if (!passedQuiz) return;
        let active = true;
        setLoadingSuggestion(true);
        portfolioService
            .getSuggestion(trackName)
            .then((res) => {
                if (!active) return;
                setSuggestion(res);
                setProjectTitle((prev) => prev || res.projectTitle);
            })
            .finally(() => {
                if (active) setLoadingSuggestion(false);
            });
        return () => {
            active = false;
        };
    }, [passedQuiz, trackName]);

    const handleRequestKokoReview = async (e) => {
        e.preventDefault();
        setPortfolioError("");
        setPortfolioSuccess("");
        setReviewing(true);
        try {
            const res = await portfolioService.reviewSubmission({
                trackName,
                title: projectTitle,
                artifactUrl,
                artifactType,
                exercisesCount: exerciseList.length,
            });
            setReviewResult(res);
            setEditableDesc(res.draftDescription);
        } catch (err) {
            setPortfolioError(err.message || "Gagal meminta masukan Sky.");
        } finally {
            setReviewing(false);
        }
    };

    const handlePreparePublishApproval = () => {
        setPendingPortfolioApproval(
            agentService.buildApprovalRequest({
                actionType: "publish_portfolio",
                title: `Persetujuan: Terbitkan Proyek "${projectTitle.trim()}" ke Portofolio`,
                whatWillBeDone: `Menyimpan dan menampilkan proyek "${projectTitle.trim()}" beserta deskripsinya di halaman Portofolio.`,
                reason: "Memastikan judul, bukti karya, dan draf deskripsi yang disusun bersama Sky sudah sesuai sebelum diterbitkan.",
                dataUsed: [
                    `Judul proyek: ${projectTitle.trim()}`,
                    `Bidang: ${trackName}`,
                    `Bukti karya (${artifactType === "image" ? "Gambar" : "Tautan"}): ${artifactUrl.trim()}`,
                    `Deskripsi yang disunting pengguna (${editableDesc.trim().length} karakter)`,
                ],
                impact: "Proyek akan muncul di halaman Portofolio pribadimu dan dapat dilihat saat kamu menyiapkan lamaran kerja.",
            }),
        );
    };

    const handleSavePortfolio = async (decisionType = "Terima", customNote = "") => {
        setSavingPortfolio(true);
        setPortfolioError("");
        try {
            const finalDescription = customNote
                ? `${editableDesc.trim()} (${customNote})`
                : editableDesc.trim();
            const saved = await portfolioService.savePortfolioItem({
                title: projectTitle.trim(),
                trackName,
                artifactType,
                artifactUrl: artifactUrl.trim(),
                description: finalDescription,
                kokoFeedback: reviewResult?.feedback || [],
            });
            addPortfolioItem(saved);
            recordCollaboration({
                topic: "Terbitkan Portofolio",
                kokoSuggestion:
                    reviewResult?.draftDescription || "Draf deskripsi proyek portofolio",
                decision: decisionType,
                reason:
                    customNote ||
                    (decisionType === "Ubah"
                        ? "Pengguna mengedit draf deskripsi Sky sebelum menerbitkan ke Portofolio."
                        : "Pengguna menyetujui penerbitan proyek ke Portofolio."),
            });
            setPortfolioSuccess("Proyek portofolio berhasil diterbitkan ke halaman Portofolio.");
            setPendingPortfolioApproval(null);
            setReviewResult(null);
            setArtifactUrl("");
        } catch (err) {
            setPortfolioError(err.message || "Gagal menyimpan portofolio.");
        } finally {
            setSavingPortfolio(false);
        }
    };

    const handleStartNewTrack = () => {
        recordCollaboration({
            topic: "Pilih Langkah Berikutnya",
            kokoSuggestion:
                "Tiga opsi pasca uji kompetensi (Portofolio, Pelajari Lebih Dalam, Bidang Lain).",
            decision: "Ubah",
            reason: "Pengguna memilih belajar bidang baru; progres bidang lama diarsipkan.",
        });
        archiveCurrentTrackForNewSurvey();
        navigate("/survey");
    };

    return (
        <div className="space-y-6">
            <Stepper currentStage={6} unlockedStage={progress.unlockedStage} />

            <PixelWindow
                title="tahap_6_pilih_langkah_berikutnya.app"
                tone="lavender"
                icon={<FolderIcon className="w-4 h-4" />}
                statusLeft="Tiga pilihan fleksibel — bisa diganti kapan saja"
                statusRight="Tahap 6 / 7"
            >
                <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1">
                        <SplitHeading
                            as="h1"
                            immediate
                            className="font-pixel text-2xl sm:text-3xl m-0"
                        >
                            Tahap 6: Pilih Langkah Berikutnya
                        </SplitHeading>
                        <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                            Kamu sudah lulus Uji Kompetensi. Pilih langkah yang paling cocok untukmu
                            sekarang — bisa diganti kapan saja, dan halaman Lowongan sudah langsung
                            terbuka tanpa syarat portofolio.
                        </p>
                    </div>
                    <Button variant="mint" size="md" onClick={() => navigate("/jobs")}>
                        Buka Lowongan Kerja
                    </Button>
                </div>

                {!passedQuiz ? (
                    <EmptyState
                        title="Halaman Pilih Langkah masih terkunci"
                        description="Selesaikan seluruh 5 level materi dan lulus Uji Kompetensi (skor minimal 70%) untuk membuka pilihan langkah berikutnya."
                        actionLabel="Ke Tahap 5: Uji Kompetensi"
                        onAction={() => navigate("/validation-2")}
                    />
                ) : (
                    <div className="space-y-6">
                        {/* 3 Pilihan Utama (bisa diganti kapan saja) */}
                        <div
                            className="grid grid-cols-1 md:grid-cols-3 gap-4"
                            role="tablist"
                            aria-label="Pilih langkah berikutnya"
                        >
                            <PixelCard
                                variant={activeChoice === "portfolio" ? "sticky" : "paper"}
                                interactive
                                animate={false}
                                className="space-y-2.5 flex flex-col justify-between"
                            >
                                <div className="space-y-1.5">
                                    <Badge tone="blue">Pilihan A</Badge>
                                    <h2 className="font-pixel text-xl m-0">Bikin Portofolio</h2>
                                    <p
                                        className="text-xs sm:text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Sky merangkum hasil belajarmu, menyarankan proyek kecil,
                                        memberi masukan, dan menyiapkan draf deskripsi yang bisa
                                        kamu edit.
                                    </p>
                                </div>
                                <Button
                                    variant={activeChoice === "portfolio" ? "primary" : "ghost"}
                                    size="sm"
                                    fullWidth
                                    onClick={() => selectNextStep("portfolio")}
                                >
                                    {activeChoice === "portfolio"
                                        ? "✓ Sedang Dipilih"
                                        : "Pilih Bikin Portofolio"}
                                </Button>
                            </PixelCard>

                            <PixelCard
                                variant={activeChoice === "deep_dive" ? "sticky" : "paper"}
                                interactive
                                animate={false}
                                className="space-y-2.5 flex flex-col justify-between"
                            >
                                <div className="space-y-1.5">
                                    <Badge tone="mint">Pilihan B</Badge>
                                    <h2 className="font-pixel text-xl m-0">Pelajari Lebih Dalam</h2>
                                    <p
                                        className="text-xs sm:text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Akses materi dan tantangan lanjutan di bidang {trackName}{" "}
                                        untuk memperkuat daya saingmu.
                                    </p>
                                </div>
                                <Button
                                    variant={activeChoice === "deep_dive" ? "primary" : "ghost"}
                                    size="sm"
                                    fullWidth
                                    onClick={() => selectNextStep("deep_dive")}
                                >
                                    {activeChoice === "deep_dive"
                                        ? "✓ Sedang Dipilih"
                                        : "Pilih Pelajari Lebih Dalam"}
                                </Button>
                            </PixelCard>

                            <PixelCard
                                variant={activeChoice === "new_track" ? "sticky" : "paper"}
                                interactive
                                animate={false}
                                className="space-y-2.5 flex flex-col justify-between"
                            >
                                <div className="space-y-1.5">
                                    <Badge tone="lavender">Pilihan C</Badge>
                                    <h2 className="font-pixel text-xl m-0">Belajar Bidang Lain</h2>
                                    <p
                                        className="text-xs sm:text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Mulai survei bidang baru dan roadmap baru. Progres bidang
                                        lamamu tetap tersimpan di riwayat profil.
                                    </p>
                                </div>
                                <Button
                                    variant={activeChoice === "new_track" ? "primary" : "ghost"}
                                    size="sm"
                                    fullWidth
                                    onClick={() => selectNextStep("new_track")}
                                >
                                    {activeChoice === "new_track"
                                        ? "✓ Sedang Dipilih"
                                        : "Pilih Belajar Bidang Lain"}
                                </Button>
                            </PixelCard>
                        </div>

                        {/* PANEL PILIHAN A: BIKIN PORTOFOLIO */}
                        {activeChoice === "portfolio" && (
                            <div className="y2k-panel p-5 space-y-5">
                                <div className="flex flex-col sm:flex-row items-start gap-4">
                                    <Mascot mood="happy" size={64} />
                                    <div className="space-y-1.5 flex-1">
                                        <h3 className="font-pixel text-2xl m-0">
                                            Ringkasan Belajar & Saran Proyek Kecil dari Sky
                                        </h3>
                                        <p
                                            className="text-xs sm:text-sm m-0"
                                            style={{ color: "var(--graphite-secondary)" }}
                                        >
                                            Kamu sudah menyelesaikan 5 level di bidang{" "}
                                            <strong>{trackName}</strong> dan menyimpan{" "}
                                            <strong>{exerciseList.length} bahan latihan</strong>.
                                        </p>
                                        {loadingSuggestion ? (
                                            <LoadingState message="Sky menyiapkan saran proyek kecil..." />
                                        ) : (
                                            suggestion && (
                                                <div className="y2k-subpanel p-3.5 text-xs sm:text-sm mt-2 space-y-1">
                                                    <div
                                                        className="font-semibold"
                                                        style={{ color: "var(--cobalt-primary)" }}
                                                    >
                                                        Saran proyek: {suggestion.projectTitle}
                                                    </div>
                                                    <p
                                                        className="m-0"
                                                        style={{ color: "var(--stapler-ink)" }}
                                                    >
                                                        {suggestion.brief}
                                                    </p>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>

                                {portfolioError && <ErrorState message={portfolioError} />}
                                {portfolioSuccess && (
                                    <div
                                        className="p-3.5 rounded-[8px] flex flex-wrap items-center justify-between gap-2 text-sm font-semibold"
                                        style={{
                                            backgroundColor: "var(--stamp-mint-bg)",
                                            color: "var(--stamp-mint-ink)",
                                        }}
                                    >
                                        <span>{portfolioSuccess}</span>
                                        <Button
                                            variant="mint"
                                            size="sm"
                                            onClick={() => navigate("/portfolio")}
                                        >
                                            Lihat Halaman Portofolio
                                        </Button>
                                    </div>
                                )}

                                {/* Form kirim link atau gambar */}
                                <form onSubmit={handleRequestKokoReview} className="space-y-3.5">
                                    <div>
                                        <label
                                            htmlFor="pf-title"
                                            className="block text-xs font-semibold mb-1"
                                        >
                                            Judul Proyek Portofolio
                                        </label>
                                        <input
                                            id="pf-title"
                                            type="text"
                                            value={projectTitle}
                                            onChange={(e) => setProjectTitle(e.target.value)}
                                            placeholder="Contoh: Halaman Profil UMKM Responsif"
                                            className="y2k-input"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <label
                                                htmlFor="pf-type"
                                                className="block text-xs font-semibold mb-1"
                                            >
                                                Jenis Bukti Karya
                                            </label>
                                            <select
                                                id="pf-type"
                                                value={artifactType}
                                                onChange={(e) => setArtifactType(e.target.value)}
                                                className="y2k-input"
                                            >
                                                <option value="link">
                                                    Tautan (GitHub / Drive / Web)
                                                </option>
                                                <option value="image">
                                                    Nama / URL Gambar Cuplikan
                                                </option>
                                            </select>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label
                                                htmlFor="pf-url"
                                                className="block text-xs font-semibold mb-1"
                                            >
                                                {artifactType === "image"
                                                    ? "URL atau Nama Gambar Karya"
                                                    : "Tautan Proyek"}
                                            </label>
                                            <input
                                                id="pf-url"
                                                type="text"
                                                value={artifactUrl}
                                                onChange={(e) => setArtifactUrl(e.target.value)}
                                                placeholder={
                                                    artifactType === "image"
                                                        ? "Contoh: cuplikan-proyek-umkm.png"
                                                        : "Contoh: https://github.com/username/proyek-mini"
                                                }
                                                className="y2k-input"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <Button type="submit" variant="primary" loading={reviewing}>
                                        Minta Masukan & Draf Deskripsi dari Sky
                                    </Button>
                                </form>

                                {/* Masukan Sky + Draf Deskripsi yang Bisa Diedit */}
                                {reviewResult && (
                                    <PixelCard
                                        variant="blue"
                                        animate={false}
                                        className="space-y-3.5"
                                    >
                                        <div className="flex items-center gap-2 font-pixel text-xl">
                                            <StickyNoteIcon className="w-5 h-5" />
                                            <span>
                                                Masukan Sky & Draf Deskripsi (Bisa Kamu Edit)
                                            </span>
                                        </div>

                                        <ul className="list-disc pl-5 text-xs sm:text-sm space-y-1 m-0">
                                            {reviewResult.feedback.map((fb) => (
                                                <li key={fb}>{fb}</li>
                                            ))}
                                        </ul>

                                        <div>
                                            <label
                                                htmlFor="pf-desc"
                                                className="block text-xs font-semibold mb-1"
                                            >
                                                Draf Deskripsi Portofolio (edit bebas sesuai
                                                gayamu):
                                            </label>
                                            <textarea
                                                id="pf-desc"
                                                rows={3}
                                                value={editableDesc}
                                                onChange={(e) => setEditableDesc(e.target.value)}
                                                className="y2k-input"
                                            />
                                        </div>

                                        {!pendingPortfolioApproval ? (
                                            <div className="flex flex-wrap gap-2.5">
                                                <Button
                                                    variant="primary"
                                                    onClick={handlePreparePublishApproval}
                                                >
                                                    Tinjau Persetujuan Terbitkan Portofolio
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => {
                                                        recordCollaboration({
                                                            topic: "Penyusunan Deskripsi Portofolio",
                                                            kokoSuggestion:
                                                                reviewResult.draftDescription,
                                                            decision: "Tolak",
                                                            reason: "Pengguna batal memakai draf deskripsi Sky.",
                                                        });
                                                        setReviewResult(null);
                                                    }}
                                                >
                                                    Batal / Tolak Draf
                                                </Button>
                                            </div>
                                        ) : (
                                            <AgentApprovalCard
                                                request={pendingPortfolioApproval}
                                                loading={savingPortfolio}
                                                onApprove={() =>
                                                    handleSavePortfolio(
                                                        editableDesc.trim() ===
                                                            reviewResult.draftDescription.trim()
                                                            ? "Terima"
                                                            : "Ubah",
                                                    )
                                                }
                                                onModify={(customNote) =>
                                                    handleSavePortfolio("Ubah", customNote)
                                                }
                                                onReject={(reason) => {
                                                    recordCollaboration({
                                                        topic: "Terbitkan Portofolio",
                                                        kokoSuggestion:
                                                            pendingPortfolioApproval.whatWillBeDone,
                                                        decision: "Tolak",
                                                        reason,
                                                    });
                                                    setPendingPortfolioApproval(null);
                                                }}
                                                modifyPlaceholder="Tambahkan catatan singkat pada deskripsi proyek..."
                                            />
                                        )}
                                    </PixelCard>
                                )}
                            </div>
                        )}

                        {/* PANEL PILIHAN B: PELAJARI LEBIH DALAM */}
                        {activeChoice === "deep_dive" && (
                            <div className="y2k-panel p-5 space-y-4">
                                <div className="space-y-1">
                                    <h3 className="font-pixel text-2xl m-0">
                                        Materi & Tantangan Lanjutan — {trackName}
                                    </h3>
                                    <p
                                        className="text-xs sm:text-sm m-0"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        Tantangan tambahan ini bersifat opsional untuk memperdalam
                                        kemampuan praktikmu di bidang yang sama.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {deepDiveList.map((mod, idx) => {
                                        const done = (progress.completedDeepDiveIds || []).includes(
                                            mod.id,
                                        );
                                        return (
                                            <PixelCard
                                                key={mod.id}
                                                variant={done ? "mint" : "paper"}
                                                interactive
                                                staggerIndex={idx}
                                                className="space-y-3 flex flex-col justify-between"
                                            >
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <Badge tone={done ? "mint" : "lavender"}>
                                                            {done ? "Tuntas" : "Tantangan Lanjutan"}
                                                        </Badge>
                                                        <span
                                                            className="text-xs tabular-nums"
                                                            style={{
                                                                color: "var(--pencil-tertiary)",
                                                            }}
                                                        >
                                                            {mod.duration}
                                                        </span>
                                                    </div>
                                                    <h4 className="font-pixel text-lg m-0">
                                                        {mod.title}
                                                    </h4>
                                                    <p
                                                        className="text-xs sm:text-sm m-0"
                                                        style={{
                                                            color: "var(--graphite-secondary)",
                                                        }}
                                                    >
                                                        {mod.description}
                                                    </p>
                                                </div>
                                                <Button
                                                    variant={done ? "ghost" : "primary"}
                                                    size="sm"
                                                    onClick={() => toggleDeepDiveCompleted(mod.id)}
                                                >
                                                    {done
                                                        ? "✓ Selesai Dikerjakan"
                                                        : "Tandai Tantangan Selesai"}
                                                </Button>
                                            </PixelCard>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* PANEL PILIHAN C: BELAJAR BIDANG LAIN */}
                        {activeChoice === "new_track" && (
                            <div className="y2k-panel p-5 space-y-4">
                                <div className="flex flex-col sm:flex-row items-start gap-4">
                                    <Mascot mood="greeting" size={62} />
                                    <div className="space-y-2">
                                        <h3 className="font-pixel text-2xl m-0">
                                            Mulai Survei & Roadmap Bidang Baru
                                        </h3>
                                        <p
                                            className="text-sm m-0"
                                            style={{ color: "var(--graphite-secondary)" }}
                                        >
                                            Progres bidang <strong>{trackName}</strong> (termasuk
                                            hasil uji kompetensi dan portofolio) akan{" "}
                                            <strong>tetap tersimpan di arsip halaman Profil</strong>
                                            . Kamu bisa menjelajahi bidang baru tanpa kehilangan
                                            pencapaian sebelumnya.
                                        </p>
                                        <div className="pt-1">
                                            <Button
                                                variant="primary"
                                                size="lg"
                                                onClick={handleStartNewTrack}
                                            >
                                                Arsipkan Bidang Ini & Mulai Survei Baru
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Akses Langsung ke Lowongan */}
                        <div
                            className="pt-4 flex flex-wrap items-center justify-between gap-3"
                            style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                        >
                            <div
                                className="flex items-center gap-2 text-xs sm:text-sm"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                <CheckBadgeIcon className="w-4 h-4 shrink-0" />
                                <span>
                                    Portofolio bersifat opsional dan bukan syarat untuk melamar di
                                    halaman Lowongan.
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button variant="ghost" onClick={() => navigate("/portfolio")}>
                                    Buka Halaman Portofolio
                                </Button>
                                <Button variant="mint" onClick={() => navigate("/jobs")}>
                                    <span className="inline-flex items-center gap-1.5">
                                        <BriefcaseIcon className="w-4 h-4" />
                                        <span>Lanjut ke Tahap 7: Lowongan</span>
                                    </span>
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </PixelWindow>
        </div>
    );
}
