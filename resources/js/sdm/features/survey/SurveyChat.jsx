import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { surveyService } from '../../services/surveyService';
import { useApp } from '../../context/AppContext';
import ChatBubble from '../../components/ChatBubble';
import Button from '../../components/Button';
import Mascot from '../../components/Mascot';
import { LoadingState, ErrorState, PixelCelebration } from '../../components/StateFeedback';

const TOTAL_QUESTIONS = 6;

function normalizeRoadmapForFrontend(apiRoadmap) {
  if (!apiRoadmap) return null;
  return {
    id: apiRoadmap.id,
    version: apiRoadmap.version || 1,
    trackName: apiRoadmap.track_name || apiRoadmap.trackName,
    careerGoal: apiRoadmap.career_goal || apiRoadmap.careerGoal,
    weeklyHours: apiRoadmap.weekly_hours || apiRoadmap.weeklyHours,
    weeklyTargetSessions: apiRoadmap.weekly_target_sessions || apiRoadmap.weeklyTargetSessions || 3,
    totalWeeks: apiRoadmap.total_weeks || apiRoadmap.totalWeeks || 10,
    approved: Boolean(apiRoadmap.approved),
    summary: apiRoadmap.summary || '',
    targetJobMatch: apiRoadmap.target_job_match || apiRoadmap.targetJobMatch || null,
    createdAt: apiRoadmap.created_at || new Date().toISOString(),
    levels: (apiRoadmap.levels || []).map((lvl) => ({
      id: lvl.id,
      dbId: lvl.id,
      level: lvl.level,
      title: lvl.title,
      duration: lvl.duration,
      skills: Array.isArray(lvl.skills) ? lvl.skills : [],
      status: lvl.status || (lvl.level === 1 ? 'in_progress' : 'locked'),
      kokoReason: lvl.koko_reason || lvl.kokoReason || '',
    })),
  };
}

export default function SurveyChat() {
  const { saveSurveyAndRoadmap } = useApp();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [error, setError] = useState('');
  const [failedAction, setFailedAction] = useState(null); // { kind: 'question', step, history } | { kind: 'submit', history }

  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]); // [{ step, question, answer }]
  const [isTyping, setIsTyping] = useState(false);

  const [textInput, setTextInput] = useState('');
  const [multiSelected, setMultiSelected] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const chatEndRef = useRef(null);

  const fetchQuestionFromHermes = async (step, hist, isInitial = false) => {
    if (isInitial) setLoadingInit(true);
    else setIsTyping(true);
    setError('');
    setFailedAction(null);

    try {
      const q = await surveyService.getNextQuestion(step, hist);
      setCurrentQuestion(q);
      setCurrentStep(step);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${step}-${Date.now()}`,
          sender: 'ai',
          text: q.question,
          mood: q.mood || 'greeting',
        },
      ]);
    } catch (err) {
      setError(err.message || 'Gagal memuat pertanyaan dari Hermes AI.');
      setFailedAction({ kind: 'question', step, history: hist, isInitial });
    } finally {
      setLoadingInit(false);
      setIsTyping(false);
    }
  };

  const submitAllToHermes = async (finalHistory) => {
    setIsTyping(true);
    setSubmitting(true);
    setError('');
    setFailedAction(null);

    try {
      const res = await surveyService.submitSurvey(finalHistory);
      const formattedRoadmap = normalizeRoadmapForFrontend(res.roadmap);
      const summaryText =
        res.analysis?.summary ||
        'Survei selesai dianalisis! Sky sudah menyusun roadmap 5 level khusus sesuai jawabanmu.';

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-done',
          sender: 'ai',
          mood: 'cheering',
          text: summaryText,
        },
      ]);

      saveSurveyAndRoadmap(res.surveyRecord, formattedRoadmap);
      setFinished(true);
      setCelebrating(true);
      setTimeout(() => {
        navigate('/roadmap');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Gagal menganalisis hasil survei lewat Hermes AI.');
      setFailedAction({ kind: 'submit', history: finalHistory });
    } finally {
      setIsTyping(false);
      setSubmitting(false);
    }
  };

  useEffect(() => {
    fetchQuestionFromHermes(1, [], true);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isTyping]);

  const answeredTotal = Math.min(history.length, TOTAL_QUESTIONS);
  const progressRatio = answeredTotal / TOTAL_QUESTIONS;
  const progressPercent = Math.round(progressRatio * 100);

  const advanceSurvey = async (value, displayText) => {
    if (!currentQuestion || isTyping || submitting || finished) return;

    const entry = {
      step: currentStep,
      question: currentQuestion.question,
      answer: value,
    };
    const nextHistory = [...history, entry];

    setHistory(nextHistory);
    setMessages((prev) => [
      ...prev,
      { id: `usr-${currentStep}-${Date.now()}`, sender: 'user', text: displayText },
    ]);
    setTextInput('');
    setMultiSelected([]);
    setCurrentQuestion(null);

    if (currentStep < TOTAL_QUESTIONS) {
      await fetchQuestionFromHermes(currentStep + 1, nextHistory, false);
    } else {
      await submitAllToHermes(nextHistory);
    }
  };

  const handleRetry = () => {
    if (!failedAction) {
      fetchQuestionFromHermes(1, [], true);
      return;
    }
    if (failedAction.kind === 'question') {
      fetchQuestionFromHermes(failedAction.step, failedAction.history, failedAction.isInitial);
    } else if (failedAction.kind === 'submit') {
      submitAllToHermes(failedAction.history);
    }
  };

  const toggleMultiOption = (opt) => {
    setMultiSelected((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  if (loadingInit) {
    return <LoadingState message="Sky sedang menghubungi Hermes AI untuk menyiapkan pertanyaan pertama..." />;
  }

  return (
    <div className="space-y-4">
      <PixelCelebration active={celebrating} />

      {/* Progress Bar Survei */}
      <div className="y2k-panel p-4 space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="font-semibold tabular-nums" style={{ color: 'var(--stapler-ink)' }}>
            Progres survei AI: {answeredTotal} dari {TOTAL_QUESTIONS} pertanyaan
          </span>
          <span className="font-pixel text-base tabular-nums" style={{ color: 'var(--folder-sky-ink)' }}>
            {progressPercent}%
          </span>
        </div>
        <div className="y2k-progress-track">
          <div className="y2k-progress-fill" style={{ transform: `scaleX(${progressRatio})` }} />
        </div>
      </div>

      {/* Area Chat */}
      <div
        className="y2k-subpanel p-4 sm:p-5 h-[360px] sm:h-[400px] overflow-y-auto space-y-3.5"
        data-lenis-prevent
        aria-live="polite"
      >
        {messages.map((msg) => (
          <ChatBubble key={msg.id} sender={msg.sender} text={msg.text} mood={msg.mood} />
        ))}
        {isTyping && (
          <ChatBubble
            sender="ai"
            isTyping
            text={submitting ? 'Sky sedang menganalisis jawabanmu dan menyusun roadmap 5 level...' : undefined}
          />
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Error State tanpa fallback palsu + tombol Coba Lagi */}
      {error && <ErrorState message={error} onRetry={handleRetry} />}

      {/* Area Input Jawaban */}
      {!finished && !error && currentQuestion && !isTyping && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            {currentQuestion.type === 'single' && 'Pilih salah satu jawaban'}
            {currentQuestion.type === 'multiple' && 'Pilih satu atau lebih jawaban'}
            {currentQuestion.type === 'text' && 'Ketik jawaban singkatmu'}
          </div>

          {currentQuestion.type === 'single' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(currentQuestion.options || []).map((opt) => (
                <Button
                  key={opt}
                  variant="ghost"
                  className="justify-start text-left"
                  onClick={() => advanceSurvey(opt, opt)}
                >
                  {opt}
                </Button>
              ))}
            </div>
          )}

          {currentQuestion.type === 'multiple' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(currentQuestion.options || []).map((opt) => {
                  const selected = multiSelected.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleMultiOption(opt)}
                      aria-pressed={selected}
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--stamp-mint-bg)',
                              color: 'var(--stamp-mint-ink)',
                              boxShadow: '0 0 0 1.5px var(--stamp-mint-ink)',
                            }
                          : {
                              backgroundColor: 'var(--ivory-paper)',
                              color: 'var(--stapler-ink)',
                              boxShadow: '0 0 0 1px var(--hairline-default)',
                            }
                      }
                      className="min-h-[44px] text-left px-3.5 py-2.5 rounded-[8px] text-sm font-medium flex items-center gap-2.5 transition-[background-color,transform] duration-150 cursor-pointer active:scale-[0.98]"
                    >
                      <span
                        style={{
                          backgroundColor: 'var(--paper-raised)',
                          boxShadow: '0 0 0 1px var(--hairline-strong)',
                        }}
                        className="w-4 h-4 rounded-[3px] flex items-center justify-center text-xs shrink-0"
                      >
                        {selected ? '✓' : ''}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              <Button
                variant="primary"
                disabled={multiSelected.length === 0}
                onClick={() => advanceSurvey(multiSelected, multiSelected.join(', '))}
              >
                Kirim Pilihan ({multiSelected.length})
              </Button>
            </div>
          )}

          {currentQuestion.type === 'text' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!textInput.trim()) return;
                advanceSurvey(textInput.trim(), textInput.trim());
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={currentQuestion.placeholder || 'Ketik jawaban singkatmu...'}
                className="y2k-input flex-1"
                autoFocus
              />
              <Button type="submit" variant="primary" disabled={!textInput.trim()}>
                Kirim Jawaban
              </Button>
            </form>
          )}
        </div>
      )}

      {finished && (
        <div
          className="p-4 rounded-[10px] flex items-center justify-between gap-3 flex-wrap"
          style={{
            backgroundColor: 'var(--stamp-mint-bg)',
            boxShadow: '0 0 0 1px var(--stamp-mint-border)',
          }}
        >
          <div className="flex items-center gap-3">
            <Mascot mood="cheering" size={48} />
            <span className="text-sm font-semibold" style={{ color: 'var(--stamp-mint-ink)' }}>
              Survei selesai dianalisis! Mengarahkan ke Tahap 2 (Roadmap 5 Level)...
            </span>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/roadmap')}>
            Buka Roadmap
          </Button>
        </div>
      )}
    </div>
  );
}
