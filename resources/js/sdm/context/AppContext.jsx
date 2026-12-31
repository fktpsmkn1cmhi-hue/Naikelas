import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "../services/authService";
import { progressService } from "../services/progressService";
import { computeTargetJobMatch } from "../mocks/mockData";

const STATE_STORAGE_KEY = "sdm_roadmap_app_state_v2";

const INITIAL_PROGRESS = {
    unlockedStage: 1, // 1..7 (Survei -> Roadmap -> Persetujuan -> Materi 1-5 -> Uji -> Pilih Langkah -> Lowongan)
    surveyAnswers: null,
    surveyHistory: [],
    roadmap: null,
    roadmapHistory: [],
    completedMaterialIds: [],
    exerciseNotes: {}, // { [levelId]: { levelNumber, title, note, link, savedAt } }
    weeklySessions: 0, // Target mingguan (bukan streak harian)
    optionalAiModuleDone: false,
    validationResult: null,
    selectedNextStep: null, // 'portfolio' | 'deep_dive' | 'new_track'
    portfolioItems: [],
    completedDeepDiveIds: [],
    archivedTracks: [], // Progres bidang lama tetap tersimpan saat belajar bidang lain
    collaborationLog: [], // Jejak Kolaborasi: saran Sky, keputusan (Terima/Ubah/Tolak), alasan, tanggal
    seenIntros: {
        landing: false,
        postLogin: false,
        survey: false,
    },
};

function loadPersistedProgress() {
    try {
        const raw = localStorage.getItem(STATE_STORAGE_KEY);
        if (!raw) return INITIAL_PROGRESS;
        const parsed = JSON.parse(raw);
        return {
            ...INITIAL_PROGRESS,
            ...parsed,
            seenIntros: {
                ...INITIAL_PROGRESS.seenIntros,
                ...parsed.seenIntros,
            },
        };
    } catch {
        return INITIAL_PROGRESS;
    }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState(() => loadPersistedProgress());
    const [streak, setStreak] = useState(null);
    const [streakLoading, setStreakLoading] = useState(false);
    const [streakError, setStreakError] = useState("");

    const refreshStreak = useCallback(async () => {
        setStreakLoading(true);
        setStreakError("");
        try {
            const res = await progressService.getStreak();
            setStreak(res?.data || res || null);
        } catch (err) {
            setStreakError(err?.message || "Gagal memuat streak.");
        } finally {
            setStreakLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user) {
            refreshStreak();
        } else {
            setStreak(null);
        }
    }, [user, refreshStreak]);

    useEffect(() => {
        let active = true;

        authService
            .getCurrentUser()
            .then((me) => {
                if (active) setUser(me);
            })
            .catch(() => {
                if (active) setUser(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(progress));
        } catch {
            // Abaikan jika storage penuh
        }
    }, [progress]);

    const login = useCallback(async (credentials) => {
        const res = await authService.login(credentials);
        setUser(res.user);
        return res.user;
    }, []);

    const register = useCallback(async (payload) => {
        const res = await authService.register(payload);
        setUser(res.user);
        return res.user;
    }, []);

    const logout = useCallback(async () => {
        try {
            await authService.logout();
        } finally {
            setUser(null);
        }
    }, []);

    const markIntroSeen = useCallback((introKey) => {
        setProgress((prev) => ({
            ...prev,
            seenIntros: {
                ...prev.seenIntros,
                [introKey]: true,
            },
        }));
    }, []);

    /**
     * Catat setiap kolaborasi Manusia–AI (saran Sky, keputusan pengguna, alasan, tanggal).
     */
    const recordCollaboration = useCallback(({ topic, kokoSuggestion, decision, reason = "" }) => {
        const entry = {
            id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            topic,
            kokoSuggestion,
            decision, // 'Terima' | 'Ubah' | 'Tolak'
            reason: reason || "-",
            date: new Date().toISOString(),
        };
        setProgress((prev) => ({
            ...prev,
            collaborationLog: [entry, ...(prev.collaborationLog || [])],
        }));
    }, []);

    const saveSurveyAndRoadmap = useCallback((surveyRecord, roadmap) => {
        setProgress((prev) => {
            const updated = {
                ...prev,
                unlockedStage: Math.max(prev.unlockedStage, 2),
                surveyAnswers: surveyRecord.answers,
                surveyHistory: [surveyRecord, ...prev.surveyHistory],
            };
            if (roadmap) {
                updated.roadmap = roadmap;
                updated.completedMaterialIds = [];
                updated.validationResult = null;
                updated.roadmapHistory = [
                    {
                        id: roadmap.id,
                        version: roadmap.version,
                        trackName: roadmap.trackName,
                        careerGoal: roadmap.careerGoal,
                        approved: false,
                        revisionNote: roadmap.revisionNote,
                        createdAt: roadmap.createdAt,
                    },
                    ...prev.roadmapHistory,
                ];
            }
            return updated;
        });
        refreshStreak();
    }, [refreshStreak]);

    const updateRoadmapRevision = useCallback((revisedRoadmap) => {
        setProgress((prev) => ({
            ...prev,
            unlockedStage: Math.max(prev.unlockedStage, 3),
            roadmap: revisedRoadmap,
            roadmapHistory: [
                {
                    id: revisedRoadmap.id,
                    version: revisedRoadmap.version,
                    trackName: revisedRoadmap.trackName,
                    careerGoal: revisedRoadmap.careerGoal,
                    approved: false,
                    revisionNote: revisedRoadmap.revisionNote,
                    createdAt: revisedRoadmap.createdAt,
                },
                ...prev.roadmapHistory,
            ],
        }));
    }, []);

    const approveCurrentRoadmap = useCallback((approvedRoadmap) => {
        setProgress((prev) => ({
            ...prev,
            unlockedStage: Math.max(prev.unlockedStage, 4),
            roadmap: approvedRoadmap,
            roadmapHistory: prev.roadmapHistory.map((item) =>
                item.id === approvedRoadmap.id ? { ...item, approved: true } : item,
            ),
        }));
    }, []);

    const setMaterialCompleted = useCallback((itemId, isDone, totalMaterialsCount = 20) => {
        setProgress((prev) => {
            const exists = prev.completedMaterialIds.includes(itemId);
            let nextCompleted = prev.completedMaterialIds;
            let nextWeeklySessions = prev.weeklySessions || 0;

            if (isDone && !exists) {
                nextCompleted = [...prev.completedMaterialIds, itemId];
                nextWeeklySessions += 1;
            } else if (!isDone && exists) {
                nextCompleted = prev.completedMaterialIds.filter((id) => id !== itemId);
            }

            let nextRoadmap = prev.roadmap;
            if (nextRoadmap?.levels) {
                const updatedLevels = nextRoadmap.levels.map((lvl) => {
                    const levelPrefix = `${lvl.id}-`;
                    const doneInLevel = nextCompleted.filter((id) =>
                        id.startsWith(levelPrefix),
                    ).length;
                    if (doneInLevel >= 4) return { ...lvl, status: "completed" };
                    if (doneInLevel > 0) return { ...lvl, status: "in_progress" };
                    return { ...lvl, status: "locked" };
                });

                // Pastikan level 1 minimal in_progress jika belum selesai, dan level berikutnya terbuka setelah sebelumnya selesai
                if (updatedLevels[0]?.status === "locked") {
                    updatedLevels[0] = { ...updatedLevels[0], status: "in_progress" };
                }
                for (let i = 0; i < updatedLevels.length; i += 1) {
                    if (
                        updatedLevels[i].status === "completed" &&
                        updatedLevels[i + 1]?.status === "locked"
                    ) {
                        updatedLevels[i + 1] = { ...updatedLevels[i + 1], status: "in_progress" };
                    }
                }

                const updatedMatch = computeTargetJobMatch(
                    prev.surveyAnswers,
                    nextRoadmap.trackName,
                    nextCompleted.length,
                    totalMaterialsCount,
                );

                nextRoadmap = {
                    ...nextRoadmap,
                    levels: updatedLevels,
                    targetJobMatch: updatedMatch,
                };
            }

            // ATURAN BARU: Uji Kompetensi (Tahap 5) hanya terbuka jika SEMUA 5 level (20 item) selesai!
            const allFiveLevelsCompleted =
                totalMaterialsCount > 0 && nextCompleted.length >= totalMaterialsCount;

            return {
                ...prev,
                completedMaterialIds: nextCompleted,
                weeklySessions: nextWeeklySessions,
                roadmap: nextRoadmap,
                unlockedStage: allFiveLevelsCompleted
                    ? Math.max(prev.unlockedStage, 5)
                    : prev.unlockedStage,
            };
        });
    }, []);

    const completeAllInLevel = useCallback((levelId, itemIds, totalMaterialsCount = 20) => {
        setProgress((prev) => {
            const merged = Array.from(new Set([...prev.completedMaterialIds, ...itemIds]));
            const added = merged.length - prev.completedMaterialIds.length;
            let nextRoadmap = prev.roadmap;

            if (nextRoadmap?.levels) {
                const updatedLevels = nextRoadmap.levels.map((lvl) => {
                    const levelPrefix = `${lvl.id}-`;
                    const doneInLevel = merged.filter((id) => id.startsWith(levelPrefix)).length;
                    if (doneInLevel >= 4) return { ...lvl, status: "completed" };
                    if (doneInLevel > 0) return { ...lvl, status: "in_progress" };
                    return { ...lvl, status: "locked" };
                });
                if (updatedLevels[0]?.status === "locked") {
                    updatedLevels[0] = { ...updatedLevels[0], status: "in_progress" };
                }
                for (let i = 0; i < updatedLevels.length; i += 1) {
                    if (
                        updatedLevels[i].status === "completed" &&
                        updatedLevels[i + 1]?.status === "locked"
                    ) {
                        updatedLevels[i + 1] = { ...updatedLevels[i + 1], status: "in_progress" };
                    }
                }

                nextRoadmap = {
                    ...nextRoadmap,
                    levels: updatedLevels,
                    targetJobMatch: computeTargetJobMatch(
                        prev.surveyAnswers,
                        nextRoadmap.trackName,
                        merged.length,
                        totalMaterialsCount,
                    ),
                };
            }

            const allFiveLevelsCompleted = merged.length >= totalMaterialsCount;
            return {
                ...prev,
                completedMaterialIds: merged,
                weeklySessions: (prev.weeklySessions || 0) + (added > 0 ? 1 : 0),
                roadmap: nextRoadmap,
                unlockedStage: allFiveLevelsCompleted
                    ? Math.max(prev.unlockedStage, 5)
                    : prev.unlockedStage,
            };
        });
    }, []);

    const saveExerciseArtifact = useCallback((levelId, payload) => {
        setProgress((prev) => ({
            ...prev,
            exerciseNotes: {
                ...prev.exerciseNotes,
                [levelId]: {
                    ...payload,
                    savedAt: new Date().toISOString(),
                },
            },
        }));
    }, []);

    const toggleOptionalAiModule = useCallback(() => {
        setProgress((prev) => ({
            ...prev,
            optionalAiModuleDone: !prev.optionalAiModuleDone,
        }));
    }, []);

    const applyLighterSchedule = useCallback(
        (newWeeklyTarget = 2, note = "Jadwal diperingan oleh pengguna") => {
            setProgress((prev) => {
                if (!prev.roadmap) return prev;
                return {
                    ...prev,
                    roadmap: {
                        ...prev.roadmap,
                        weeklyHours: "3–5 jam / minggu (Jadwal Ringan)",
                        weeklyTargetSessions: newWeeklyTarget,
                        revisionNote: note,
                    },
                };
            });
        },
        [],
    );

    const unlockStage = useCallback((stageNumber) => {
        setProgress((prev) => ({
            ...prev,
            unlockedStage: Math.max(prev.unlockedStage, stageNumber),
        }));
    }, []);

    const saveValidationResult = useCallback((result) => {
        setProgress((prev) => ({
            ...prev,
            validationResult: result,
            // Lulus >= 70% -> langsung buka Tahap 6 (Pilih Langkah) & Tahap 7 (Lowongan)
            // Portofolio TIDAK menjadi syarat membuka Lowongan!
            unlockedStage: result.passed ? 7 : Math.max(prev.unlockedStage, 5),
        }));
    }, []);

    const selectNextStep = useCallback((stepChoice) => {
        setProgress((prev) => ({
            ...prev,
            selectedNextStep: stepChoice,
        }));
    }, []);

    const addPortfolioItem = useCallback((savedItem) => {
        setProgress((prev) => ({
            ...prev,
            portfolioItems: [savedItem, ...(prev.portfolioItems || [])],
        }));
    }, []);

    const toggleDeepDiveCompleted = useCallback((moduleId) => {
        setProgress((prev) => {
            const list = prev.completedDeepDiveIds || [];
            const exists = list.includes(moduleId);
            return {
                ...prev,
                completedDeepDiveIds: exists
                    ? list.filter((id) => id !== moduleId)
                    : [...list, moduleId],
            };
        });
    }, []);

    /**
     * Pilihan (c) "Belajar bidang lain": simpan progres bidang lama ke archivedTracks,
     * lalu siapkan pengguna masuk ke survei bidang baru tanpa menghapus riwayat lama.
     */
    const archiveCurrentTrackForNewSurvey = useCallback(() => {
        setProgress((prev) => {
            const archived = prev.roadmap
                ? [
                      {
                          id: `arc-${Date.now()}`,
                          trackName: prev.roadmap.trackName,
                          careerGoal: prev.roadmap.careerGoal,
                          completedCount: prev.completedMaterialIds.length,
                          validationScore: prev.validationResult?.score ?? null,
                          archivedAt: new Date().toISOString(),
                      },
                      ...(prev.archivedTracks || []),
                  ]
                : prev.archivedTracks || [];

            return {
                ...prev,
                archivedTracks: archived,
                selectedNextStep: "new_track",
            };
        });
    }, []);

    const resetProgress = useCallback(() => {
        setProgress(INITIAL_PROGRESS);
        localStorage.removeItem(STATE_STORAGE_KEY);
    }, []);

    return (
        <AppContext.Provider
            value={{
                user,
                loading,
                progress,
                streak,
                streakLoading,
                streakError,
                refreshStreak,
                login,
                register,
                logout,
                markIntroSeen,
                recordCollaboration,
                saveSurveyAndRoadmap,
                updateRoadmapRevision,
                approveCurrentRoadmap,
                setMaterialCompleted,
                completeAllInLevel,
                saveExerciseArtifact,
                toggleOptionalAiModule,
                applyLighterSchedule,
                unlockStage,
                saveValidationResult,
                selectNextStep,
                addPortfolioItem,
                toggleDeepDiveCompleted,
                archiveCurrentTrackForNewSurvey,
                resetProgress,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) {
        throw new Error("useApp harus digunakan di dalam AppProvider");
    }
    return ctx;
}
