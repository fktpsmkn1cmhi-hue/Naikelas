import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

const STATE_STORAGE_KEY = 'sdm_roadmap_app_state_v1';

const INITIAL_PROGRESS = {
  unlockedStage: 1, // 1..6
  surveyAnswers: null,
  surveyHistory: [],
  roadmap: null,
  roadmapHistory: [],
  completedMaterialIds: [],
  validationResult: null,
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
        ...(parsed.seenIntros || {}),
      },
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [progress, setProgress] = useState(() => loadPersistedProgress());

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
    await authService.logout();
    setUser(null);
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

  const saveSurveyAndRoadmap = useCallback((surveyRecord, roadmap) => {
    setProgress((prev) => ({
      ...prev,
      unlockedStage: Math.max(prev.unlockedStage, 2),
      surveyAnswers: surveyRecord.answers,
      surveyHistory: [surveyRecord, ...prev.surveyHistory],
      roadmap,
      roadmapHistory: [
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
      ],
    }));
  }, []);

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
        item.id === approvedRoadmap.id ? { ...item, approved: true } : item
      ),
    }));
  }, []);

  const setMaterialCompleted = useCallback((itemId, isDone, totalMaterialsCount = 16) => {
    setProgress((prev) => {
      const exists = prev.completedMaterialIds.includes(itemId);
      let nextCompleted = prev.completedMaterialIds;
      if (isDone && !exists) {
        nextCompleted = [...prev.completedMaterialIds, itemId];
      } else if (!isDone && exists) {
        nextCompleted = prev.completedMaterialIds.filter((id) => id !== itemId);
      }

      let nextRoadmap = prev.roadmap;
      if (nextRoadmap?.levels) {
        const updatedLevels = nextRoadmap.levels.map((lvl) => {
          const levelPrefix = `${lvl.id}-`;
          const doneInLevel = nextCompleted.filter((id) => id.startsWith(levelPrefix)).length;
          if (doneInLevel >= 4) return { ...lvl, status: 'completed' };
          if (doneInLevel > 0) return { ...lvl, status: 'in_progress' };
          return lvl;
        });

        for (let i = 0; i < updatedLevels.length; i += 1) {
          if (updatedLevels[i].status === 'completed' && updatedLevels[i + 1]?.status === 'locked') {
            updatedLevels[i + 1] = { ...updatedLevels[i + 1], status: 'in_progress' };
          }
        }
        nextRoadmap = { ...nextRoadmap, levels: updatedLevels };
      }

      const shouldUnlockStage5 = nextCompleted.length >= Math.min(4, totalMaterialsCount);

      return {
        ...prev,
        completedMaterialIds: nextCompleted,
        roadmap: nextRoadmap,
        unlockedStage: shouldUnlockStage5 ? Math.max(prev.unlockedStage, 5) : prev.unlockedStage,
      };
    });
  }, []);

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
      unlockedStage: result.passed ? 6 : Math.max(prev.unlockedStage, 5),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(INITIAL_PROGRESS);
    localStorage.removeItem(STATE_STORAGE_KEY);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        progress,
        login,
        register,
        logout,
        markIntroSeen,
        saveSurveyAndRoadmap,
        updateRoadmapRevision,
        approveCurrentRoadmap,
        setMaterialCompleted,
        unlockStage,
        saveValidationResult,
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
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
