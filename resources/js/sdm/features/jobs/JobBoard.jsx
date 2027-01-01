import React, { useState, useEffect, useMemo } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "../../context/AppContext";
import { jobService } from "../../services/jobService";
import { agentService } from "../../services/agentService";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Mascot from "../../components/Mascot";
import AgentApprovalCard from "../../components/AgentApprovalCard";
import VendorLogo from "./VendorLogo";
import VendorProfileModal from "./VendorProfileModal";
import { LoadingState, EmptyState, ErrorState } from "../../components/StateFeedback";
import { CheckBadgeIcon, FolderIcon } from "../../components/OfficeIcons";

const CATEGORIES = [
    "Semua",
    "Web & Aplikasi Digital",
    "Administrasi Kantor & Data",
    "Desain Grafis & Konten Sosial Media",
    "Customer Service & Operasional Bisnis",
];

const CITIES = ["Semua", "Jakarta", "Bandung", "Surabaya", "Yogyakarta", "Remote"];

export default function JobBoard() {
    const { user, progress, recordCollaboration } = useApp();
    const preferredTrack = progress.roadmap?.trackName || "";

    const [category, setCategory] = useState("Semua");
    const [city, setCity] = useState("Semua");
    const [viewMode, setViewMode] = useState("jobs"); // 'jobs' | 'vendors'
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [appliedIds, setAppliedIds] = useState([]);
    const [selectedVendorId, setSelectedVendorId] = useState(null);
    const [pendingVendorApply, setPendingVendorApply] = useState(null); // { job, request }
    const [applyNotice, setApplyNotice] = useState("");

    const [aiRecs, setAiRecs] = useState([]);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState("");
    const [aiRequested, setAiRequested] = useState(false);

    const truncate = (text, max = 100) => {
        if (!text) return "";
        return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
    };

    const loadAiRecommendations = async () => {
        setAiRequested(true);
        setAiLoading(true);
        setAiError("");
        try {
            const data = await jobService.getAiRecommendations();
            setAiRecs(Array.isArray(data) ? data : []);
        } catch (err) {
            setAiError(err.message || "Gagal memuat rekomendasi AI.");
        } finally {
            setAiLoading(false);
        }
    };

    const fetchJobs = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await jobService.getJobs({ category, city, preferredTrack });
            setJobs(data);
        } catch (err) {
            setError(err.message || "Gagal memuat daftar lowongan kerja.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, [category, city, preferredTrack]);

    useEffect(() => {
        if (!loading) {
            const timer = setTimeout(() => ScrollTrigger.refresh(), 100);
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [loading, jobs.length, viewMode]);

    // Kelompokkan lowongan per vendor
    const vendorGroups = useMemo(() => {
        const map = new Map();
        jobs.forEach((job) => {
            const vId = job.vendorId || job.vendor;
            if (!map.has(vId)) {
                map.set(vId, {
                    vendor: job.vendorProfile || {
                        id: vId,
                        name: job.vendor,
                        code: job.vendor.slice(0, 2).toUpperCase(),
                        logoTone: "blue",
                        sector: job.category,
                        address: job.location,
                        description: "Profil vendor contoh untuk simulasi.",
                        websiteUrl: job.applyUrl,
                    },
                    jobs: [],
                });
            }
            map.get(vId).jobs.push(job);
        });
        return Array.from(map.values());
    }, [jobs]);

    const activeVendorGroup = useMemo(
        () => vendorGroups.find((g) => g.vendor.id === selectedVendorId) || null,
        [vendorGroups, selectedVendorId],
    );

    const handleApply = (job) => {
        setSelectedVendorId(null);
        setApplyNotice("");
        const request = agentService.buildApprovalRequest({
            actionType: "apply_vendor",
            title: `Persetujuan: Kirim Data & Kunjungi ${job.vendor}`,
            whatWillBeDone: `Mengarahkanmu ke halaman vendor ${job.vendor} untuk posisi "${job.title}" (${job.type}) dengan ringkasan skill yang cocok.`,
            reason: `Posisi ini memiliki kecocokan ${job.matchScore}% dengan roadmap ${preferredTrack || job.category} dan hasil uji kompetensimu.`,
            dataUsed: [
                `Nama & status: ${user?.name || "Peserta"} (${user?.status || "Peserta Siap Kerja"})`,
                `Skor Uji Kompetensi: ${progress.validationResult?.score ?? "-"}%`,
                `Skill relevan: ${(job.skills || []).join(", ")}`,
                `Jumlah portofolio tersimpan: ${(progress.portfolioItems || []).length} proyek (opsional)`,
            ],
            impact: `Tautan vendor contoh (${job.vendor}) akan dibuka di tab baru dan lamaran dicatat di status kunjunganmu.`,
        });
        setPendingVendorApply({ job, request });
    };

    const confirmVendorApply = (decisionType, reason) => {
        if (!pendingVendorApply) return;
        const { job, request } = pendingVendorApply;
        if (!appliedIds.includes(job.id)) {
            setAppliedIds((prev) => [...prev, job.id]);
        }
        recordCollaboration({
            topic: `Kirim Data ke Vendor (${job.vendor})`,
            kokoSuggestion: request.whatWillBeDone,
            decision: decisionType,
            reason,
        });
        if (job.applyUrl) {
            window.open(job.applyUrl, "_blank", "noopener,noreferrer");
            setApplyNotice(`Disetujui. Halaman vendor contoh ${job.vendor} telah dibuka di tab baru.`);
        } else {
            setApplyNotice(`Disetujui, tetapi link lamaran untuk "${job.title}" belum tersedia. Hubungi vendor ${job.vendor} secara langsung.`);
        }
        setPendingVendorApply(null);
    };

    const renderJobCard = (job, idx) => {
        const isApplied = appliedIds.includes(job.id);
        const vProfile = job.vendorProfile;
        const vCode = vProfile?.code || job.vendor.slice(0, 2).toUpperCase();
        const vTone = vProfile?.logoTone || "blue";

        return (
            <Card
                key={job.id}
                variant="paper"
                interactive
                staggerIndex={idx}
                className="flex flex-col justify-between gap-4"
            >
                <div className="space-y-3.5">
                    {/* Gambar cover lowongan (jika tersedia) */}
                    {job.coverImageUrl && (
                        <img
                            src={job.coverImageUrl}
                            alt={`Cover ${job.title}`}
                            loading="lazy"
                            className="w-full h-32 object-cover rounded-[8px]"
                            style={{ boxShadow: "0 0 0 1px var(--hairline-subtle)" }}
                        />
                    )}
                    {/* Baris Vendor Langsung (Logo Pixel + Nama Vendor + Akses Profil) */}
                    <div
                        className="flex items-center justify-between gap-3 pb-3"
                        style={{ borderBottom: "1px solid var(--hairline-subtle)" }}
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <VendorLogo code={vCode} tone={vTone} size={42} name={job.vendor} />
                            <div className="min-w-0">
                                <button
                                    type="button"
                                    onClick={() => setSelectedVendorId(job.vendorId)}
                                    className="text-left text-sm font-bold truncate block max-w-full hover:underline cursor-pointer bg-transparent border-0 p-0"
                                    style={{ color: "var(--folder-sky-ink)" }}
                                >
                                    {job.vendor}
                                </button>
                                <div
                                    className="text-xs truncate"
                                    style={{ color: "var(--pencil-tertiary)" }}
                                >
                                    {job.category}
                                </div>
                            </div>
                        </div>

                        <Badge tone="mint" className="tabular-nums shrink-0">
                            <CheckBadgeIcon className="w-3.5 h-3.5" />
                            {job.matchScore}% cocok
                        </Badge>
                    </div>

                    {/* Posisi & Detail Utama */}
                    <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="font-pixel text-lg m-0 leading-snug">{job.title}</h3>
                            <Badge tone="neutral" className="shrink-0">
                                {job.type}
                            </Badge>
                        </div>

                        <div
                            className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs tabular-nums"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            <div>
                                <span style={{ color: "var(--pencil-tertiary)" }}>Lokasi: </span>
                                <span>{job.location}</span>
                            </div>
                            <div>
                                <span style={{ color: "var(--pencil-tertiary)" }}>Estimasi: </span>
                                <strong style={{ color: "var(--stapler-ink)" }}>
                                    {job.salary}
                                </strong>
                            </div>
                        </div>
                    </div>

                    {/* Deskripsi singkat lowongan */}
                    {job.description && (
                        <p
                            className="text-xs sm:text-sm m-0 leading-relaxed"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            {truncate(job.description, 100)}
                        </p>
                    )}

                    {/* Skill yang Cocok */}
                    <div className="flex flex-wrap gap-1.5">
                        {(job.skills || []).map((sk) => (
                            <span
                                key={sk}
                                className="text-xs font-medium px-2 py-0.5 rounded-[5px]"
                                style={{
                                    backgroundColor: "var(--manila-folder)",
                                    color: "var(--graphite-secondary)",
                                    boxShadow: "0 0 0 1px var(--hairline-subtle)",
                                }}
                            >
                                {sk}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Aksi Kartu */}
                <div className="flex items-center gap-2 pt-1">
                    <Button
                        variant={isApplied ? "mint" : "primary"}
                        fullWidth
                        onClick={() => handleApply(job)}
                    >
                        {isApplied ? "✓ Vendor Dikunjungi" : "Lamar / Kunjungi Vendor"}
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedVendorId(job.vendorId)}
                        aria-label={`Lihat profil ${job.vendor}`}
                    >
                        Profil
                    </Button>
                </div>
            </Card>
        );
    };

    return (
        <div className="space-y-6">
            {/* Panel Profil Vendor (Modal) */}
            <VendorProfileModal
                vendor={activeVendorGroup?.vendor || null}
                jobs={activeVendorGroup?.jobs || []}
                appliedIds={appliedIds}
                onApply={handleApply}
                onClose={() => setSelectedVendorId(null)}
            />

            {/* Kartu Persetujuan sebelum mengirim data / mengunjungi vendor */}
            {pendingVendorApply && (
                <AgentApprovalCard
                    request={pendingVendorApply.request}
                    onApprove={(reason) => confirmVendorApply("Terima", reason)}
                    onModify={(customNote) => confirmVendorApply("Ubah", customNote)}
                    onReject={(reason) => {
                        recordCollaboration({
                            topic: `Kirim Data ke Vendor (${pendingVendorApply.job.vendor})`,
                            kokoSuggestion: pendingVendorApply.request.whatWillBeDone,
                            decision: "Tolak",
                            reason,
                        });
                        setApplyNotice("Pengiriman data ke vendor dibatalkan.");
                        setPendingVendorApply(null);
                    }}
                    modifyPlaceholder="Contoh: Kirim tanpa melampirkan portofolio..."
                />
            )}

            {applyNotice && (
                <div
                    className="p-3.5 rounded-[8px] text-xs sm:text-sm font-semibold"
                    style={{
                        backgroundColor: "var(--cobalt-tint)",
                        color: "var(--cobalt-ink)",
                        boxShadow: "0 0 0 1px var(--hairline-default)",
                    }}
                >
                    {applyNotice}
                </div>
            )}

            {/* Banner Penjelasan + Penanda Data Contoh */}
            <div
                className="p-4 rounded-[10px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                style={{
                    backgroundColor: "var(--stamp-mint-bg)",
                    boxShadow: "0 0 0 1px var(--stamp-mint-border)",
                }}
            >
                <div className="flex items-start sm:items-center gap-3.5">
                    <Mascot mood="cheering" size={58} />
                    <div className="space-y-1">
                        <h2 className="font-pixel text-xl m-0">
                            Lowongan & Profil Vendor Penyedia Kerja
                        </h2>
                        <p
                            className="text-xs sm:text-sm m-0"
                            style={{ color: "var(--stamp-mint-ink)" }}
                        >
                            Persentase kecocokan dihitung dari roadmap{" "}
                            <strong>{preferredTrack || "pilihanmu"}</strong>. Seluruh vendor dan
                            lowongan di halaman ini adalah <strong>data contoh</strong>.
                        </p>
                    </div>
                </div>
                <Badge tone="neutral" className="shrink-0">
                    Data contoh
                </Badge>
            </div>

            {/* Filter Bidang, Lokasi, dan Toggle Tampilan */}
            <div className="y2k-panel p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label
                            htmlFor="filter-category"
                            className="block text-xs font-semibold mb-1.5"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            Filter bidang
                        </label>
                        <select
                            id="filter-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="y2k-input"
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="filter-city"
                            className="block text-xs font-semibold mb-1.5"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            Filter lokasi
                        </label>
                        <select
                            id="filter-city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="y2k-input"
                        >
                            {CITIES.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div
                    className="flex flex-wrap items-center justify-between gap-2 pt-2"
                    style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                >
                    <div
                        className="flex flex-wrap gap-2"
                        role="group"
                        aria-label="Mode tampilan lowongan"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode("jobs")}
                            aria-pressed={viewMode === "jobs"}
                            className="y2k-tab"
                        >
                            Daftar Lowongan ({jobs.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("vendors")}
                            aria-pressed={viewMode === "vendors"}
                            className="y2k-tab"
                        >
                            Kelompok per Vendor ({vendorGroups.length})
                        </button>
                    </div>

                    <span
                        className="text-xs tabular-nums"
                        style={{ color: "var(--pencil-tertiary)" }}
                    >
                        Klik nama vendor untuk melihat profil lengkap
                    </span>
                </div>
            </div>

            {/* Konten Lowongan / Kelompok Vendor */}
            {loading ? (
                <LoadingState message="Mencocokkan skill-mu dengan daftar vendor lowongan..." />
            ) : error ? (
                <ErrorState message={error} onRetry={fetchJobs} />
            ) : jobs.length === 0 ? (
                <EmptyState
                    title="Tidak ada lowongan untuk filter ini"
                    description="Ubah filter bidang atau lokasi ke Semua untuk melihat seluruh lowongan contoh."
                    actionLabel="Reset Filter"
                    onAction={() => {
                        setCategory("Semua");
                        setCity("Semua");
                    }}
                />
            ) : viewMode === "jobs" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {jobs.map((job, idx) => renderJobCard(job, idx))}
                </div>
            ) : (
                <div className="space-y-6">
                    {vendorGroups.map(({ vendor, jobs: vJobs }, gIdx) => (
                        <section key={vendor.id} className="y2k-subpanel p-4 sm:p-5 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <VendorLogo
                                        code={vendor.code}
                                        tone={vendor.logoTone}
                                        size={48}
                                        name={vendor.name}
                                    />
                                    <div className="min-w-0">
                                        <h3 className="font-pixel text-xl m-0 truncate">
                                            {vendor.name}
                                        </h3>
                                        <div
                                            className="flex flex-wrap gap-x-3 text-xs"
                                            style={{ color: "var(--pencil-tertiary)" }}
                                        >
                                            <span>{vendor.sector}</span>
                                            <span>{vendor.address}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <Badge tone="neutral" className="tabular-nums">
                                        <FolderIcon className="w-3.5 h-3.5" />
                                        {vJobs.length} posisi
                                    </Badge>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setSelectedVendorId(vendor.id)}
                                    >
                                        Profil Vendor
                                    </Button>
                                </div>
                            </div>

                            <p
                                className="text-xs sm:text-sm m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {vendor.description}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                {vJobs.map((job, jIdx) => renderJobCard(job, gIdx + jIdx))}
                            </div>
                        </section>
                    ))}
                </div>
            )}

            {/* Rekomendasi AI (Gemini) — posisi relevan + link pencarian platform Indonesia */}
            <section className="y2k-subpanel p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Mascot mood="thinking" size={48} />
                        <div>
                            <h3 className="font-pixel text-lg sm:text-xl m-0 flex items-center gap-2">
                                Rekomendasi AI
                                <Badge tone="blue" className="shrink-0">
                                    AI Recommendation
                                </Badge>
                            </h3>
                            <p
                                className="text-xs sm:text-sm m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                Posisi relevan hasil analisis AI dari skill roadmap-mu, lengkap dengan
                                link pencarian ke Jobstreet, Glints, LinkedIn, dan Kalibrr.
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={loadAiRecommendations}
                        disabled={aiLoading}
                        className="shrink-0"
                    >
                        {aiLoading
                            ? "Menganalisis..."
                            : aiRequested
                              ? "Muat Ulang Rekomendasi"
                              : "Minta Rekomendasi AI"}
                    </Button>
                </div>

                {aiLoading ? (
                    <LoadingState message="Koko sedang meminta rekomendasi ke AI..." />
                ) : aiError ? (
                    <ErrorState message={aiError} onRetry={loadAiRecommendations} />
                ) : aiRequested && aiRecs.length === 0 ? (
                    <EmptyState
                        title="Belum ada rekomendasi AI"
                        description="Layanan AI belum tersedia saat ini. Coba lagi nanti atau jelajahi daftar lowongan di atas."
                    />
                ) : aiRecs.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {aiRecs.map((rec) => (
                            <Card key={rec.id} variant="paper" className="flex flex-col gap-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <h4 className="font-pixel text-base m-0 leading-snug">
                                            {rec.position}
                                        </h4>
                                        <div
                                            className="text-xs truncate"
                                            style={{ color: "var(--pencil-tertiary)" }}
                                        >
                                            {rec.company}
                                        </div>
                                    </div>
                                    <Badge tone="blue" className="shrink-0">
                                        AI Recommendation
                                    </Badge>
                                </div>

                                {rec.description && (
                                    <p
                                        className="text-xs sm:text-sm m-0 leading-relaxed"
                                        style={{ color: "var(--graphite-secondary)" }}
                                    >
                                        {truncate(rec.description, 120)}
                                    </p>
                                )}

                                {(rec.skills || []).length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {rec.skills.map((sk) => (
                                            <span
                                                key={sk}
                                                className="text-xs font-medium px-2 py-0.5 rounded-[5px]"
                                                style={{
                                                    backgroundColor: "var(--manila-folder)",
                                                    color: "var(--graphite-secondary)",
                                                    boxShadow: "0 0 0 1px var(--hairline-subtle)",
                                                }}
                                            >
                                                {sk}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div
                                    className="flex flex-wrap gap-1.5 pt-1"
                                    style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                                >
                                    {Object.entries(rec.searchLinks || {}).map(([platform, url]) => (
                                        <a
                                            key={platform}
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold px-2.5 py-1 rounded-[6px] capitalize hover:underline"
                                            style={{
                                                backgroundColor: "var(--cobalt-tint)",
                                                color: "var(--cobalt-ink)",
                                            }}
                                        >
                                            Cari di {platform}
                                        </a>
                                    ))}
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <p
                        className="text-xs sm:text-sm m-0"
                        style={{ color: "var(--pencil-tertiary)" }}
                    >
                        Klik tombol di atas untuk meminta rekomendasi posisi dari AI.
                    </p>
                )}
            </section>
        </div>
    );
}
