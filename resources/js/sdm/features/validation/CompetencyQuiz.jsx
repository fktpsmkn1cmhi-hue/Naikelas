import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { validationService } from "../../services/validationService";
import PixelCard from "../../components/PixelCard";
import Button from "../../components/Button";
import Mascot from "../../components/Mascot";
import KokoProactiveBanner from "../../components/KokoProactiveBanner";
import { LoadingState, ErrorState, PixelCelebration } from "../../components/StateFeedback";

export default function CompetencyQuiz() {
    const { progress, saveValidationResult, recordCollaboration } = useApp();
    const navigate = useNavigate();

    const [questions, setQuestions] = useState([]);
    const [selected, setSelected] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(progress.validationResult || null);
    const [celebrating, setCelebrating] = useState(false);
    const [showProactiveHelp, setShowProactiveHelp] = useState(false);
    const [proactiveNotice, setProactiveNotice] = useState("");

    const loadQuestions = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await validationService.getAssessmentQuestions();
            setQuestions(data);
        } catch (err) {
            setError(err.message || "Gagal memuat soal evaluasi.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadQuestions();
    }, []);

    const answeredCount = Object.keys(selected).length;
    const allAnswered = questions.length > 0 && answeredCount === questions.length;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!allAnswered) return;
        setSubmitting(true);
        setError("");
        try {
            const res = await validationService.submitAssessment(selected);
            setResult(res);
            saveValidationResult(res);
            if (res.passed) {
                setCelebrating(true);
                setShowProactiveHelp(false);
                setTimeout(() => setCelebrating(false), 2000);
            } else {
                setShowProactiveHelp(true);
            }
        } catch (err) {
            setError(err.message || "Gagal menilai jawaban.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetake = () => {
        setSelected({});
        setResult(null);
        setShowProactiveHelp(false);
        setProactiveNotice("");
    };

    if (loading) return <LoadingState message="Menyiapkan lembar uji kompetensi..." />;
    if (error) return <ErrorState message={error} onRetry={loadQuestions} />;

    return (
        <div className="space-y-6">
            <PixelCelebration active={celebrating} />

            {result ? (
                <div className="space-y-5">
                    <PixelCard
                        variant={result.passed ? "mint" : "pink"}
                        animate={false}
                        className="flex flex-col sm:flex-row items-center gap-5 p-6 text-center sm:text-left"
                    >
                        <Mascot mood={result.passed ? "cheering" : "thinking"} size={86} />
                        <div className="space-y-2">
                            <div className="font-pixel text-3xl tabular-nums">
                                Skor Kamu: {result.score}% ({result.correctCount}/{result.total}{" "}
                                Benar)
                            </div>
                            <div className="text-base font-bold">
                                {result.passed
                                    ? "Lulus Uji Kompetensi — Tahap Pilih Langkah & Lowongan Terbuka"
                                    : "Belum Lulus (Minimal 70%) — Yuk pelajari ulang bagian yang perlu diperkuat"}
                            </div>
                            <p
                                className="text-sm m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {result.passed
                                    ? "Kamu bisa memilih langkah berikutnya (bikin portofolio, pelajari lebih dalam, atau belajar bidang lain) atau langsung melihat daftar lowongan."
                                    : "Jangan khawatir, Sky sudah merangkum level materi yang perlu kamu ulang."}
                            </p>
                        </div>
                    </PixelCard>

                    {/* Sky Proaktif saat uji kompetensi belum lulus */}
                    {!result.passed && showProactiveHelp && (
                        <KokoProactiveBanner
                            title="Skor uji belum mencapai 70% — mau penjelasan cara lain & latihan tambahan?"
                            observation="Sky melihat ada beberapa studi kasus yang masih membingungkan di evaluasi tadi."
                            suggestion="Buka ringkasan penjelasan dengan pendekatan contoh sehari-hari dan 1 latihan singkat sebelum mencoba uji kompetensi lagi."
                            extraDetail="Tips cepat: selalu dahulukan klarifikasi instruksi, pecah pekerjaan ke checklist kecil, periksa ulang hasil, dan gunakan AI sebagai asisten draf sambil tetap mengambil keputusan sendiri."
                            onAccept={(reason) => {
                                recordCollaboration({
                                    topic: "Bantuan Gagal Uji Kompetensi",
                                    kokoSuggestion:
                                        "Penjelasan cara lain dan latihan tambahan sebelum mengulang uji kompetensi.",
                                    decision: "Terima",
                                    reason,
                                });
                                setShowProactiveHelp(false);
                                setProactiveNotice(
                                    "Saran diterima. Kamu bisa langsung mencoba kuis lagi atau mengulang materi terkait.",
                                );
                            }}
                            onModify={(customNote) => {
                                recordCollaboration({
                                    topic: "Bantuan Gagal Uji Kompetensi",
                                    kokoSuggestion:
                                        "Penjelasan cara lain dan latihan tambahan sebelum mengulang uji kompetensi.",
                                    decision: "Ubah",
                                    reason: customNote,
                                });
                                setShowProactiveHelp(false);
                                setProactiveNotice(`Penyesuaianmu dicatat: "${customNote}".`);
                            }}
                            onReject={(reason) => {
                                recordCollaboration({
                                    topic: "Bantuan Gagal Uji Kompetensi",
                                    kokoSuggestion:
                                        "Penjelasan cara lain dan latihan tambahan sebelum mengulang uji kompetensi.",
                                    decision: "Tolak",
                                    reason,
                                });
                                setShowProactiveHelp(false);
                                setProactiveNotice(
                                    "Saran Sky ditolak. Kamu bebas menentukan cara belajarmu sendiri.",
                                );
                            }}
                        />
                    )}

                    {proactiveNotice && (
                        <div
                            className="y2k-panel p-3.5 text-xs sm:text-sm"
                            style={{ color: "var(--stapler-ink)" }}
                        >
                            {proactiveNotice}
                        </div>
                    )}

                    {!result.passed && result.recommendedReview?.length > 0 && (
                        <div className="y2k-sticky-note p-4 space-y-2">
                            <h3 className="font-pixel text-xl m-0">
                                Materi yang disarankan untuk diulang
                            </h3>
                            <ul className="list-disc pl-5 text-sm space-y-1 m-0">
                                {result.recommendedReview.map((item) => (
                                    <li key={item.level}>{item.title}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                        {result.passed ? (
                            <>
                                <Button
                                    variant="primary"
                                    size="lg"
                                    onClick={() => navigate("/next-steps")}
                                >
                                    Lanjut ke Tahap 6: Pilih Langkah
                                </Button>
                                <Button variant="mint" size="lg" onClick={() => navigate("/jobs")}>
                                    Langsung ke Tahap 7: Lowongan Kerja
                                </Button>
                            </>
                        ) : (
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={() => navigate("/materials")}
                            >
                                Ulangi Materi Terkait
                            </Button>
                        )}
                        <Button variant="ghost" size="lg" onClick={handleRetake}>
                            Coba Uji Lagi
                        </Button>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="y2k-sticky-note p-4 flex items-center gap-3.5">
                        <Mascot mood="greeting" size={52} />
                        <p className="text-xs sm:text-sm m-0">
                            Jawab semua {questions.length} studi kasus di bawah ini. Skor minimal
                            kelulusan adalah <strong>70%</strong> untuk membuka halaman Pilih
                            Langkah dan Lowongan Kerja.
                        </p>
                    </div>

                    {questions.map((q, qIdx) => (
                        <PixelCard
                            key={q.id}
                            variant="paper"
                            staggerIndex={qIdx}
                            className="space-y-3"
                        >
                            <div
                                className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold tabular-nums"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                <span>Soal {qIdx + 1}</span>
                                <span>{q.levelTitle}</span>
                            </div>
                            <p
                                className="text-sm sm:text-base font-semibold m-0"
                                style={{ color: "var(--stapler-ink)" }}
                            >
                                {q.question}
                            </p>
                            <div className="space-y-2">
                                {q.options.map((opt, optIdx) => {
                                    const isPicked = selected[q.id] === optIdx;
                                    return (
                                        <label
                                            key={opt}
                                            style={
                                                isPicked
                                                    ? {
                                                          backgroundColor: "var(--cobalt-tint)",
                                                          color: "var(--cobalt-ink)",
                                                          boxShadow:
                                                              "0 0 0 1.5px var(--cobalt-primary)",
                                                      }
                                                    : {
                                                          backgroundColor: "var(--inbox-inset)",
                                                          color: "var(--stapler-ink)",
                                                          boxShadow:
                                                              "0 0 0 1px var(--hairline-subtle)",
                                                      }
                                            }
                                            className="min-h-[44px] flex items-start gap-2.5 p-3 rounded-[8px] text-xs sm:text-sm font-medium cursor-pointer transition-colors"
                                        >
                                            <input
                                                type="radio"
                                                name={q.id}
                                                checked={isPicked}
                                                onChange={() =>
                                                    setSelected((prev) => ({
                                                        ...prev,
                                                        [q.id]: optIdx,
                                                    }))
                                                }
                                                className="mt-1"
                                            />
                                            <span>{opt}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </PixelCard>
                    ))}

                    <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
                        <span
                            className="text-xs sm:text-sm tabular-nums"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            Terjawab:{" "}
                            <strong style={{ color: "var(--stapler-ink)" }}>
                                {answeredCount} / {questions.length}
                            </strong>
                        </span>
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            disabled={!allAnswered}
                            loading={submitting}
                        >
                            Kirim Jawaban & Lihat Skor
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}
