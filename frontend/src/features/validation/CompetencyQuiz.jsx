import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { validationService } from '../../services/validationService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Mascot from '../../components/Mascot';
import { LoadingState, ErrorState, PixelCelebration } from '../../components/StateFeedback';

export default function CompetencyQuiz() {
  const { progress, saveValidationResult } = useApp();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(progress.validationResult || null);
  const [celebrating, setCelebrating] = useState(false);

  const loadQuestions = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await validationService.getAssessmentQuestions();
      setQuestions(data);
    } catch (err) {
      setError(err.message || 'Gagal memuat soal evaluasi.');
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
    setError('');
    try {
      const res = await validationService.submitAssessment(selected);
      setResult(res);
      saveValidationResult(res);
      if (res.passed) {
        setCelebrating(true);
        setTimeout(() => setCelebrating(false), 2000);
      }
    } catch (err) {
      setError(err.message || 'Gagal menilai jawaban.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setSelected({});
    setResult(null);
  };

  if (loading) return <LoadingState message="Menyiapkan lembar uji kompetensi..." />;
  if (error) return <ErrorState message={error} onRetry={loadQuestions} />;

  return (
    <div className="space-y-6">
      <PixelCelebration active={celebrating} />

      {result ? (
        <div className="space-y-5">
          <div
            className="p-6 rounded-[10px] flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left"
            style={
              result.passed
                ? {
                    backgroundColor: 'var(--stamp-mint-bg)',
                    boxShadow: '0 0 0 1px var(--stamp-mint-border)',
                  }
                : {
                    backgroundColor: 'var(--stamp-blush-bg)',
                    boxShadow: '0 0 0 1px var(--stamp-blush-border)',
                  }
            }
          >
            <Mascot mood={result.passed ? 'cheering' : 'thinking'} size={86} />
            <div className="space-y-2">
              <div className="font-pixel text-3xl tabular-nums">
                Skor Kamu: {result.score}% ({result.correctCount}/{result.total} Benar)
              </div>
              <div className="text-base font-bold">
                {result.passed
                  ? 'Lulus Uji Kesiapan Kerja'
                  : 'Belum Lulus (Minimal 70%) — Ulangi materi terkait dulu'}
              </div>
              <p className="text-sm m-0" style={{ color: 'var(--graphite-secondary)' }}>
                {result.passed
                  ? 'Kompetensi dasarmu sudah tervalidasi. Akses daftar vendor dan lowongan kerja kini terbuka.'
                  : 'Koko menandai level materi yang perlu kamu pelajari ulang sebelum mencoba lagi.'}
              </p>
            </div>
          </div>

          {!result.passed && result.recommendedReview?.length > 0 && (
            <div className="y2k-sticky-note p-4 space-y-2">
              <h3 className="font-pixel text-lg m-0">Materi yang disarankan untuk diulang</h3>
              <ul className="list-disc pl-5 text-sm space-y-1 m-0">
                {result.recommendedReview.map((item) => (
                  <li key={item.level}>{item.title}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {result.passed ? (
              <Button variant="primary" size="lg" onClick={() => navigate('/jobs')}>
                Lanjut ke Lowongan Kerja
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={() => navigate('/materials')}>
                Ulangi Materi Terkait
              </Button>
            )}
            <Button variant="ghost" size="lg" onClick={handleRetake}>
              Coba Kuis Lagi
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="y2k-sticky-note p-4 flex items-center gap-3.5">
            <Mascot mood="greeting" size={52} />
            <p className="text-xs sm:text-sm m-0">
              Jawab semua {questions.length} studi kasus di bawah ini. Skor minimal kelulusan adalah{' '}
              <strong>70%</strong> untuk membuka daftar vendor lowongan kerja.
            </p>
          </div>

          {questions.map((q, qIdx) => (
            <Card key={q.id} variant="paper" staggerIndex={qIdx} className="space-y-3">
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold tabular-nums" style={{ color: 'var(--pencil-tertiary)' }}>
                <span>Soal {qIdx + 1}</span>
                <span>{q.levelTitle}</span>
              </div>
              <p className="text-sm sm:text-base font-semibold m-0" style={{ color: 'var(--stapler-ink)' }}>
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
                              backgroundColor: 'var(--folder-sky)',
                              color: 'var(--folder-sky-ink)',
                              boxShadow: '0 0 0 1.5px var(--folder-sky-solid)',
                            }
                          : {
                              backgroundColor: 'var(--inbox-inset)',
                              color: 'var(--stapler-ink)',
                              boxShadow: '0 0 0 1px var(--hairline-subtle)',
                            }
                      }
                      className="min-h-[44px] flex items-start gap-2.5 p-3 rounded-[8px] text-xs sm:text-sm font-medium cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={isPicked}
                        onChange={() => setSelected((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className="mt-1"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </Card>
          ))}

          <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
            <span className="text-xs sm:text-sm tabular-nums" style={{ color: 'var(--graphite-secondary)' }}>
              Terjawab: <strong style={{ color: 'var(--stapler-ink)' }}>{answeredCount} / {questions.length}</strong>
            </span>
            <Button type="submit" variant="primary" size="lg" disabled={!allAnswered} loading={submitting}>
              Kirim Jawaban & Lihat Skor
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
