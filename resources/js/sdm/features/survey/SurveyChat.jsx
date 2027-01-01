import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { surveyService } from '../../services/surveyService';
import { placementService } from '../../services/placementService';
import { useApp } from '../../context/AppContext';
import ChatBubble from '../../components/ChatBubble';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Mascot from '../../components/Mascot';
import { LoadingState, ErrorState, PixelCelebration } from '../../components/StateFeedback';

/**
 * Survei statis (dikerjakan KODE — tidak memanggil Gemini).
 * Setelah 5 pertanyaan dasar, user memilih materi, level, dan (jika perlu) tes penempatan,
 * lalu BARU memanggil Gemini di Langkah 6 untuk menyusun roadmap 5 level.
 */
const STATIC_SURVEY_QUESTIONS = [
  {
    id: 'background',
    question: 'Halo! Aku Sky. Biar rencana belajarmu pas, statusmu saat ini apa?',
    type: 'single',
    options: ['Siswa SMK', 'Siswa SMA', 'Fresh Graduate', 'Pencari Kerja'],
    mood: 'greeting',
  },
  {
    id: 'major',
    question: 'Jurusan atau latar belakang bidang yang pernah kamu pelajari apa?',
    type: 'text',
    placeholder: 'Contoh: RPL, TKJ, IPA, Akuntansi, Manajemen, atau Umum',
    mood: 'thinking',
  },
  {
    id: 'current_skills',
    question: 'Keterampilan apa yang sudah kamu kenal sejauh ini? (boleh pilih lebih dari satu)',
    type: 'multiple',
    options: [
      'Belum ada, mulai dari nol',
      'Dasar komputer & Office',
      'HTML / CSS dasar',
      'Desain grafis / Canva',
      'Komunikasi & kerja tim',
      'Bahasa Inggris dasar',
    ],
    mood: 'menunjuk',
  },
  {
    id: 'career_goal',
    question: 'Target karier atau pekerjaan apa yang ingin kamu capai dalam 3–6 bulan ke depan?',
    type: 'text',
    placeholder: 'Contoh: Junior Web Developer, Staff Admin Digital, Desainer Konten',
    mood: 'happy',
  },
  {
    id: 'weekly_hours',
    question: 'Berapa jam waktu belajar yang realistis bisa kamu luangkan tiap minggu?',
    type: 'single',
    options: ['3–5 jam / minggu', '6–10 jam / minggu', 'Lebih dari 10 jam / minggu'],
    mood: 'greeting',
  },
];

const LEVEL_CHOICES = [
  { value: 'pemula', label: 'Pemula (Fundamental)' },
  { value: 'intermediate', label: 'Intermediate (Medium)' },
  { value: 'expert', label: 'Expert' },
];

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
    levels: (apiRoadmap.levels || []).map((lvl) => {
      const rawSkills = lvl.target_skills || lvl.targetSkills || lvl.skills;
      const skills = Array.isArray(rawSkills) ? rawSkills : [];
      return {
        id: lvl.id,
        dbId: lvl.id,
        level: lvl.level,
        title: lvl.title,
        weeks: lvl.weeks,
        duration: lvl.duration || (lvl.weeks ? `${lvl.weeks} minggu` : ''),
        description: lvl.description || '',
        skills,
        targetSkills: skills,
        status: lvl.status || (lvl.level === 1 ? 'in_progress' : 'locked'),
        kokoReason: lvl.koko_reason || lvl.kokoReason || '',
      };
    }),
  };
}

/**
 * Fase alur (sesuai spesifikasi):
 * - 'survey'         : Langkah 1a — 5 pertanyaan survei statis
 * - 'pick_field'     : Langkah 1b — pilih materi lewat tombol pilihan
 * - 'pick_level'     : Langkah 2/3 — pilih level (Pemula / Intermediate / Expert)
 * - 'ask_prog_basic' : Langkah 3 — khusus Pemula pada materi butuh pemrograman: "Sudah tahu dasar pemrograman?"
 * - 'consent_basic'  : Langkah 4 — Pemula belum tahu: Sky jelaskan alasan, minta persetujuan Dasar Pemrograman
 * - 'offer_proof'    : Langkah 4b — Pemula menolak: tawarkan "Ikut tes untuk membuktikan"
 * - 'placement_test' : Tes penempatan maks 5 soal (lulus >= 4, tanpa tes ulang)
 * - 'test_result'    : Tampilkan hasil tes ramah -> tombol lanjut ke Langkah 6
 * - 'generating'     : Langkah 6 — Panggil Gemini buat roadmap 5 level
 * - 'done'           : Selesai, arahkan ke /roadmap
 */
export default function SurveyChat() {
  const { saveSurveyAndRoadmap } = useApp();
  const navigate = useNavigate();

  const [phase, setPhase] = useState('survey');
  const [surveyIdx, setSurveyIdx] = useState(0);
  const [answers, setAnswers] = useState([]); // [{ step, question, answer }]
  const [messages, setMessages] = useState([
    {
      id: 'ai-q0',
      sender: 'ai',
      text: STATIC_SURVEY_QUESTIONS[0].question,
      mood: STATIC_SURVEY_QUESTIONS[0].mood,
    },
  ]);

  const [textInput, setTextInput] = useState('');
  const [multiSelected, setMultiSelected] = useState([]);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherText, setOtherText] = useState('');

  // Data materi, level, dan tes
  const [fields, setFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(false);
  const [selectedField, setSelectedField] = useState(null); // { field, requires_programming }

  const [testCategory, setTestCategory] = useState(null); // 'programming_basic' | 'intermediate' | 'expert'
  const [testQuestions, setTestQuestions] = useState([]);
  const [testIdx, setTestIdx] = useState(0);
  const [testAnswers, setTestAnswers] = useState([]); // [{ question_id, selected_index }]
  const [testResult, setTestResult] = useState(null);
  const [loadingTest, setLoadingTest] = useState(false);

  const [pendingPlacement, setPendingPlacement] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [celebrating, setCelebrating] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, phase, testIdx, loadingTest, submitting]);

  const pushMsg = (sender, text, mood = 'greeting') => {
    setMessages((prev) => [
      ...prev,
      { id: `${sender}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, sender, text, mood },
    ]);
  };

  // --- LANGKAH 1a: Survei statis ---
  const handleSurveyAnswer = async (value, displayText) => {
    const q = STATIC_SURVEY_QUESTIONS[surveyIdx];
    const nextAnswers = [...answers, { step: surveyIdx + 1, question: q.question, answer: value }];
    setAnswers(nextAnswers);
    pushMsg('user', displayText);
    setTextInput('');
    setMultiSelected([]);
    setShowOtherInput(false);
    setOtherText('');

    const nextIdx = surveyIdx + 1;
    if (nextIdx < STATIC_SURVEY_QUESTIONS.length) {
      setSurveyIdx(nextIdx);
      pushMsg('ai', STATIC_SURVEY_QUESTIONS[nextIdx].question, STATIC_SURVEY_QUESTIONS[nextIdx].mood);
      return;
    }

    // Masuk Langkah 1b: ambil daftar pilihan materi dari backend
    setPhase('pick_field');
    setLoadingFields(true);
    setError('');
    try {
      const list = await placementService.getFields();
      setFields(list);
      pushMsg(
        'ai',
        'Mantap! Sekarang pilih materi atau bidang yang ingin kamu pelajari lewat tombol di bawah ya.',
        'menunjuk'
      );
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar pilihan materi.');
    } finally {
      setLoadingFields(false);
    }
  };

  // --- LANGKAH 1b & 2: Pilih materi + cek butuh pemrograman ---
  const handlePickField = (fieldObj) => {
    setSelectedField(fieldObj);
    pushMsg('user', fieldObj.field);
    setPhase('pick_level');

    if (fieldObj.requires_programming) {
      pushMsg(
        'ai',
        `Oke, bidang "${fieldObj.field}" membutuhkan pemahaman pemrograman. Kamu ingin mulai dari level apa?`,
        'thinking'
      );
    } else {
      pushMsg(
        'ai',
        `Sip! Bidang "${fieldObj.field}" tidak membutuhkan dasar pemrograman. Kamu ingin mulai dari level apa?`,
        'happy'
      );
    }
  };

  // --- LANGKAH 2 & 3: Pilih Level ---
  const handlePickLevel = async (levelChoice) => {
    pushMsg('user', levelChoice.label);

    // Jika materi TIDAK butuh pemrograman -> langsung ke Langkah 6 (tanpa pertanyaan/tes dasar pemrograman)
    if (!selectedField?.requires_programming) {
      await triggerGenerateRoadmap({
        selected_field: selectedField.field,
        requires_programming: false,
        assigned_level: levelChoice.value,
        include_programming_basic: false,
        note: 'Materi tidak membutuhkan pemrograman; langsung sesuai level pilihan user.',
      });
      return;
    }

    // Materi BUTUH pemrograman:
    if (levelChoice.value === 'pemula') {
      setPhase('ask_prog_basic');
      pushMsg('ai', 'Sudah tahu dasar pemrograman sebelumnya?', 'thinking');
      return;
    }

    // Intermediate atau Expert -> ikut tes (maks 5 soal, lulus >= 4)
    await startPlacementTest(levelChoice.value);
  };

  // --- LANGKAH 3 & 4: Pemula -> Sudah tahu dasar pemrograman? ---
  const handleKnowProgramming = async (knows) => {
    pushMsg('user', knows ? 'Sudah tahu' : 'Belum tahu');

    if (knows) {
      // Langkah 5: Pemula sudah tahu -> langsung ke Langkah 6
      await triggerGenerateRoadmap({
        selected_field: selectedField.field,
        requires_programming: true,
        assigned_level: 'pemula',
        include_programming_basic: false,
        note: 'Pemula sudah mengetahui dasar pemrograman.',
      });
      return;
    }

    // Langkah 4: Pemula belum tahu -> Sky jelaskan alasan & minta persetujuan Dasar Pemrograman
    setPhase('consent_basic');
    pushMsg(
      'ai',
      `Karena "${selectedField.field}" memakai konsep kode, belajar Dasar Pemrograman dulu akan membuatmu jauh lebih mudah memahami materi utamanya tanpa bingung. Setuju kalau Dasar Pemrograman kita masukkan di awal roadmap-mu?`,
      'greeting'
    );
  };

  const handleConsentBasic = async (agreed) => {
    pushMsg('user', agreed ? 'Setuju, mulai dari Dasar Pemrograman' : 'Tidak, aku mau langsung materi utama');

    if (agreed) {
      await triggerGenerateRoadmap({
        selected_field: selectedField.field,
        requires_programming: true,
        assigned_level: 'pemula',
        include_programming_basic: true,
        note: 'Pemula menyetujui belajar Dasar Pemrograman di awal roadmap.',
      });
      return;
    }

    // Menolak -> tampilkan pilihan "Ikut tes untuk membuktikan"
    setPhase('offer_proof');
    pushMsg(
      'ai',
      'Tidak masalah! Supaya kita yakin kamu siap melewati Dasar Pemrograman, kamu bisa ikut tes singkat (maksimal 5 soal, lulus jika benar minimal 4).',
      'menunjuk'
    );
  };

  // --- MULAI TES PENEMPATAN (100% KODE, TANPA GEMINI) ---
  const startPlacementTest = async (category) => {
    setLoadingTest(true);
    setError('');
    setTestCategory(category);
    setTestIdx(0);
    setTestAnswers([]);
    setTestResult(null);

    try {
      const qs = await placementService.getQuestions({
        category,
        field: selectedField?.field,
      });

      if (!qs || qs.length === 0) {
        // Jika admin belum mengisi soal untuk kategori ini, lanjut langsung dengan catatan jelas
        pushMsg(
          'ai',
          'Soal tes belum disiapkan admin untuk kategori ini, jadi kita langsung susun roadmap-mu ya!',
          'greeting'
        );
        await triggerGenerateRoadmap({
          selected_field: selectedField.field,
          requires_programming: true,
          assigned_level: category === 'programming_basic' ? 'pemula' : category,
          include_programming_basic: false,
          note: 'Soal tes belum tersedia di bank soal admin.',
        });
        return;
      }

      setTestQuestions(qs);
      setPhase('placement_test');
      const labelCat =
        category === 'programming_basic'
          ? 'Tes Dasar Pemrograman'
          : category === 'intermediate'
            ? 'Tes Penempatan Intermediate'
            : 'Tes Penempatan Expert';
      pushMsg(
        'ai',
        `${labelCat} dimulai (${qs.length} soal, lulus jika benar minimal 4). Jawab santai ya — tidak ada tes ulang.`,
        'menunjuk'
      );
    } catch (err) {
      setError(err.message || 'Gagal memuat soal tes penempatan.');
    } finally {
      setLoadingTest(false);
    }
  };

  const handleAnswerTestQuestion = async (optionIdx) => {
    const q = testQuestions[testIdx];
    if (!q || loadingTest) return;

    const nextAnswers = [...testAnswers, { question_id: q.id, selected_index: optionIdx }];
    setTestAnswers(nextAnswers);

    if (testIdx + 1 < testQuestions.length) {
      setTestIdx(testIdx + 1);
      return;
    }

    // Semua soal terjawab -> nilai di server (tidak ada tes berulang)
    setLoadingTest(true);
    setError('');
    try {
      const result = await placementService.evaluate({
        field: selectedField.field,
        category: testCategory,
        answers: nextAnswers,
      });
      setTestResult(result);
      setPhase('test_result');
      pushMsg('ai', result.friendly_message, result.passed ? 'cheering' : 'greeting');
    } catch (err) {
      setError(err.message || 'Gagal menilai hasil tes.');
    } finally {
      setLoadingTest(false);
    }
  };

  // --- LANGKAH 6: BARU PANGGIL GEMINI UNTUK MEMBUAT ROADMAP ---
  const triggerGenerateRoadmap = async (placementPayload) => {
    setPendingPlacement(placementPayload);
    setPhase('generating');
    setSubmitting(true);
    setError('');

    pushMsg(
      'ai',
      'Semua data sudah lengkap! Sekarang Sky memanggil AI untuk menyusun roadmap 5 level khusus buatmu...',
      'thinking'
    );

    try {
      const res = await surveyService.submitSurvey(answers, placementPayload);
      const formattedRoadmap = normalizeRoadmapForFrontend(res.roadmap);
      const summaryText =
        res.analysis?.summary ||
        'Roadmap 5 level selesai disusun! Yuk tinjau dulu sebelum kamu mulai belajar.';

      pushMsg('ai', summaryText, 'cheering');
      saveSurveyAndRoadmap(res.surveyRecord, formattedRoadmap);
      setPhase('done');
      setCelebrating(true);
      setTimeout(() => {
        navigate('/roadmap');
      }, 1500);
    } catch (err) {
      setError(err.message || 'AI sedang sibuk, coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMultiOption = (opt) => {
    setMultiSelected((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  // Hitung progres keseluruhan alur (6 tahap alur)
  const stepMap = {
    survey: Math.min(4, surveyIdx + 1),
    pick_field: 5,
    pick_level: 5,
    ask_prog_basic: 5,
    consent_basic: 5,
    offer_proof: 5,
    placement_test: 5,
    test_result: 5,
    generating: 6,
    done: 6,
  };
  const currentProgressStep = stepMap[phase] || 1;
  const progressRatio = currentProgressStep / 6;
  const progressPercent = Math.round(progressRatio * 100);

  const activeSurveyQ = STATIC_SURVEY_QUESTIONS[surveyIdx];
  const activeTestQ = testQuestions[testIdx];

  return (
    <div className="space-y-4">
      <PixelCelebration active={celebrating} />

      {/* Progress Bar */}
      <div className="y2k-panel p-4 space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="font-semibold tabular-nums" style={{ color: 'var(--stapler-ink)' }}>
            Alur Survei & Penempatan Level ({currentProgressStep} / 6)
          </span>
          <span className="font-pixel text-base tabular-nums" style={{ color: 'var(--folder-sky-ink)' }}>
            {progressPercent}%
          </span>
        </div>
        <div className="y2k-progress-track">
          <div className="y2k-progress-fill" style={{ transform: `scaleX(${progressRatio})` }} />
        </div>
      </div>

      {/* Area Chat Sky */}
      <div
        className="y2k-subpanel p-4 sm:p-5 h-[320px] sm:h-[360px] overflow-y-auto space-y-3.5"
        data-lenis-prevent
        aria-live="polite"
      >
        {messages.map((msg) => (
          <ChatBubble key={msg.id} sender={msg.sender} text={msg.text} mood={msg.mood} />
        ))}
        {(submitting || loadingTest || loadingFields) && (
          <ChatBubble
            sender="ai"
            isTyping
            text={
              submitting
                ? 'Sky sedang menyusun roadmap 5 level lewat Gemini...'
                : 'Sebentar ya, Sky sedang menyiapkan...'
            }
          />
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Error State dengan tombol Coba Lagi anti-double-click */}
      {error && (
        <ErrorState
          message={error}
          retrying={submitting || loadingFields || loadingTest}
          onRetry={() => {
            if (phase === 'generating' && pendingPlacement) {
              triggerGenerateRoadmap(pendingPlacement);
            } else if (phase === 'pick_field') {
              setLoadingFields(true);
              setError('');
              placementService
                .getFields()
                .then(setFields)
                .catch((err) => setError(err.message || 'Gagal memuat daftar materi.'))
                .finally(() => setLoadingFields(false));
            } else if (testCategory) {
              startPlacementTest(testCategory);
            }
          }}
        />
      )}

      {/* LANGKAH 1a: Survei Statis */}
      {phase === 'survey' && activeSurveyQ && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            {activeSurveyQ.type === 'single' && 'Pilih salah satu jawaban'}
            {activeSurveyQ.type === 'multiple' && 'Pilih satu atau lebih jawaban'}
            {activeSurveyQ.type === 'text' && 'Ketik jawaban singkatmu'}
          </div>

          {activeSurveyQ.type === 'single' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeSurveyQ.options.map((opt) => (
                  <Button
                    key={opt}
                    variant="ghost"
                    className="justify-start text-left"
                    onClick={() => { setShowOtherInput(false); handleSurveyAnswer(opt, opt); }}
                  >
                    {opt}
                  </Button>
                ))}
                <Button
                  variant={showOtherInput ? 'primary' : 'ghost'}
                  className="justify-start text-left"
                  onClick={() => { setShowOtherInput(true); setOtherText(''); }}
                >
                  Lainnya...
                </Button>
              </div>
              {showOtherInput && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!otherText.trim()) return;
                    handleSurveyAnswer(otherText.trim(), otherText.trim());
                  }}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="text"
                    value={otherText}
                    onChange={(e) => setOtherText(e.target.value)}
                    placeholder="Ketik jawabanmu sendiri..."
                    className="y2k-input flex-1"
                    autoFocus
                  />
                  <Button type="submit" variant="primary" disabled={!otherText.trim()}>
                    Kirim
                  </Button>
                </form>
              )}
            </div>
          )}

          {activeSurveyQ.type === 'multiple' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeSurveyQ.options.map((opt) => {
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
                      className="min-h-[44px] text-left px-3.5 py-2.5 rounded-[8px] text-sm font-medium flex items-center gap-2.5 cursor-pointer"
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
              {!showOtherInput ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setShowOtherInput(true); setOtherText(''); }}
                >
                  + Lainnya...
                </Button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={otherText}
                    onChange={(e) => setOtherText(e.target.value)}
                    placeholder="Ketik keterampilan lain..."
                    className="y2k-input flex-1"
                    autoFocus
                  />
                  <Button
                    variant="mint"
                    size="sm"
                    disabled={!otherText.trim()}
                    onClick={() => {
                      if (otherText.trim()) {
                        toggleMultiOption(otherText.trim());
                        setOtherText('');
                        setShowOtherInput(false);
                      }
                    }}
                  >
                    Tambah
                  </Button>
                </div>
              )}
              <Button
                variant="primary"
                disabled={multiSelected.length === 0}
                onClick={() => handleSurveyAnswer(multiSelected, multiSelected.join(', '))}
              >
                Kirim Pilihan ({multiSelected.length})
              </Button>
            </div>
          )}

          {activeSurveyQ.type === 'text' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!textInput.trim()) return;
                handleSurveyAnswer(textInput.trim(), textInput.trim());
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={activeSurveyQ.placeholder}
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

      {/* LANGKAH 1b: Pilih Materi */}
      {phase === 'pick_field' && !loadingFields && !error && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            Pilih materi yang ingin kamu pelajari:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {fields.map((item) => (
              <Button
                key={item.field}
                variant="ghost"
                className="justify-between text-left"
                onClick={() => handlePickField(item)}
              >
                <span>{item.field}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* LANGKAH 2/3: Pilih Level */}
      {phase === 'pick_level' && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            Pilih level awalmu untuk {selectedField?.field}:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {LEVEL_CHOICES.map((lvl) => (
              <Button key={lvl.value} variant="ghost" onClick={() => handlePickLevel(lvl)}>
                {lvl.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* LANGKAH 3: Pemula -> Sudah tahu dasar pemrograman? */}
      {phase === 'ask_prog_basic' && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            Pilih jawaban yang paling jujur — tidak ada jawaban salah:
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" onClick={() => handleKnowProgramming(true)}>
              Sudah tahu dasar pemrograman
            </Button>
            <Button variant="ghost" onClick={() => handleKnowProgramming(false)}>
              Belum tahu dasar pemrograman
            </Button>
          </div>
        </div>
      )}

      {/* LANGKAH 4: Persetujuan belajar Dasar Pemrograman */}
      {phase === 'consent_basic' && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="text-xs font-semibold" style={{ color: 'var(--pencil-tertiary)' }}>
            Keputusan ada di tanganmu:
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" onClick={() => handleConsentBasic(true)}>
              Setuju, masukkan Dasar Pemrograman
            </Button>
            <Button variant="ghost" onClick={() => handleConsentBasic(false)}>
              Menolak (lewati Dasar Pemrograman)
            </Button>
          </div>
        </div>
      )}

      {/* LANGKAH 4b: Pemula menolak -> Ikut tes untuk membuktikan */}
      {phase === 'offer_proof' && (
        <div className="y2k-panel p-4 space-y-3">
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="primary"
              loading={loadingTest}
              disabled={loadingTest}
              onClick={() => startPlacementTest('programming_basic')}
            >
              Ikut tes untuk membuktikan
            </Button>
            <Button
              variant="ghost"
              disabled={loadingTest}
              onClick={() => handleConsentBasic(true)}
            >
              Oke, masukkan Dasar Pemrograman saja
            </Button>
          </div>
        </div>
      )}

      {/* TES PENEMPATAN (Maks 5 soal, lulus >= 4, tanpa tes ulang) */}
      {phase === 'placement_test' && activeTestQ && (
        <div className="y2k-panel p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <Badge tone="butter" className="tabular-nums">
              Soal {testIdx + 1} dari {testQuestions.length}
            </Badge>
            <span className="text-xs" style={{ color: 'var(--pencil-tertiary)' }}>
              Syarat lulus: minimal 4 jawaban benar
            </span>
          </div>

          <p className="text-sm sm:text-base font-semibold m-0" style={{ color: 'var(--stapler-ink)' }}>
            {activeTestQ.question}
          </p>

          <div className="grid grid-cols-1 gap-2">
            {(activeTestQ.options || []).map((opt, idx) => (
              <Button
                key={idx}
                variant="ghost"
                className="justify-start text-left"
                disabled={loadingTest}
                onClick={() => handleAnswerTestQuestion(idx)}
              >
                {`${String.fromCharCode(65 + idx)}. ${opt}`}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* HASIL TES (Ramah, tanpa tes ulang) -> Lanjut ke Langkah 6 */}
      {phase === 'test_result' && testResult && (
        <div
          className="y2k-panel p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: testResult.passed ? 'var(--stamp-mint-bg)' : 'var(--butter-tint, #FFF8DC)',
          }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <Badge tone={testResult.passed ? 'mint' : 'butter'} className="tabular-nums">
              Skor: {testResult.score} / {testResult.total} ({testResult.passed ? 'Lulus' : 'Kuatkan Dasar'})
            </Badge>
            <Badge tone="blue">Level Roadmap: {testResult.assigned_level}</Badge>
          </div>
          <p className="text-sm m-0" style={{ color: 'var(--stapler-ink)' }}>
            {testResult.friendly_message}
          </p>
          <Button
            variant="primary"
            disabled={submitting}
            loading={submitting}
            onClick={() =>
              triggerGenerateRoadmap({
                selected_field: selectedField.field,
                requires_programming: true,
                assigned_level: testResult.assigned_level,
                include_programming_basic: testResult.include_programming_basic,
                note: testResult.friendly_message,
              })
            }
          >
            Susun Roadmap 5 Level dengan Sky
          </Button>
        </div>
      )}

      {/* LOADING LANGKAH 6 */}
      {phase === 'generating' && !error && (
        <LoadingState message="Sky sedang menyusun roadmap 5 level sesuai hasil survei dan levelmu..." />
      )}

      {/* SELESAI */}
      {phase === 'done' && (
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
              Roadmap 5 level siap! Mengarahkan ke Tahap 2 (Roadmap)...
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
