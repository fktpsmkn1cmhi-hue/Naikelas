import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { surveyService } from '../../services/surveyService';
import { useApp } from '../../context/AppContext';
import ChatBubble from '../../components/ChatBubble';
import Button from '../../components/Button';
import Mascot from '../../components/Mascot';
import { LoadingState, ErrorState, PixelCelebration } from '../../components/StateFeedback';

export default function SurveyChat() {
  const { saveSurveyAndRoadmap } = useApp();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [error, setError] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [messages, setMessages] = useState([]);
  const [answers, setAnswers] = useState({});
  const [isTyping, setIsTyping] = useState(false);

  const [textInput, setTextInput] = useState('');
  const [multiSelected, setMultiSelected] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const chatEndRef = useRef(null);

  const loadQuestions = async () => {
    setLoadingInit(true);
    setError('');
    try {
      const data = await surveyService.getQuestions();
      setQuestions(data);
      setMessages([
        {
          id: 'ai-0',
          sender: 'ai',
          text: data[0].question,
          mood: data[0].mood,
        },
      ]);
      setCurrentIndex(0);
    } catch (err) {
      setError(err.message || 'Gagal memuat pertanyaan survei.');
    } finally {
      setLoadingInit(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isTyping]);

  const currentQuestion = questions[currentIndex];
  const answeredTotal = Math.min(Object.keys(answers).length, questions.length);
  const progressRatio = questions.length ? answeredTotal / questions.length : 0;
  const progressPercent = Math.round(progressRatio * 100);

  const advanceSurvey = async (value, displayText) => {
    if (!currentQuestion || isTyping || submitting) return;

    const updatedAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(updatedAnswers);
    setMessages((prev) => [
      ...prev,
      { id: `usr-${currentIndex}-${Date.now()}`, sender: 'user', text: displayText },
    ]);
    setTextInput('');
    setMultiSelected([]);

    const nextIdx = currentIndex + 1;
    if (nextIdx < questions.length) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setCurrentIndex(nextIdx);
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${nextIdx}`,
            sender: 'ai',
            text: questions[nextIdx].question,
            mood: questions[nextIdx].mood,
          },
        ]);
      }, 600);
    } else {
      setIsTyping(true);
      setSubmitting(true);
      try {
        const { surveyRecord, roadmap } = await surveyService.submitSurvey(updatedAnswers);
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: 'ai-done',
            sender: 'ai',
            mood: 'cheering',
            text: `Analisis selesai. Roadmap "${roadmap.trackName}" sudah disusun untuk target "${roadmap.careerGoal}". Membuka halaman Roadmap sekarang.`,
          },
        ]);
        saveSurveyAndRoadmap(surveyRecord, roadmap);
        setCelebrating(true);
        setTimeout(() => {
          navigate('/roadmap');
        }, 1400);
      } catch (err) {
        setIsTyping(false);
        setSubmitting(false);
        setError(err.message || 'Gagal memproses hasil survei.');
      }
    }
  };

  const toggleMultiOption = (opt) => {
    setMultiSelected((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  if (loadingInit) return <LoadingState message="Koko sedang menyiapkan lembar survei..." />;
  if (error) return <ErrorState message={error} onRetry={loadQuestions} />;

  const isFinished = Object.keys(answers).length >= questions.length;

  return (
    <div className="space-y-4">
      <PixelCelebration active={celebrating} />

      {/* Progress Bar Survei (GPU scaleX) */}
      <div className="y2k-panel p-4 space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="font-semibold tabular-nums" style={{ color: 'var(--stapler-ink)' }}>
            Progres survei: {answeredTotal} dari {questions.length} pertanyaan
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
        {isTyping && <ChatBubble sender="ai" isTyping />}
        <div ref={chatEndRef} />
      </div>

      {/* Area Input Jawaban */}
      {!isFinished && currentQuestion && !isTyping && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            {currentQuestion.type === 'single' && 'Pilih salah satu jawaban'}
            {currentQuestion.type === 'multiple' && 'Pilih satu atau lebih jawaban'}
            {currentQuestion.type === 'text' && 'Ketik jawaban singkatmu'}
          </div>

          {currentQuestion.type === 'single' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQuestion.options.map((opt) => (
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
                {currentQuestion.options.map((opt) => {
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
                variant="mint"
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
                placeholder={currentQuestion.placeholder}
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

      {isFinished && (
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
              Survei selesai. Mengarahkan ke Tahap 2 (Roadmap)...
            </span>
          </div>
          <Button variant="mint" size="sm" onClick={() => navigate('/roadmap')}>
            Buka Roadmap
          </Button>
        </div>
      )}
    </div>
  );
}
