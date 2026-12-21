import { simulateNetworkDelay } from './apiClient';
import { generateRoadmapFromSurvey, previewRevisionImpact } from '../mocks/mockData';

export const roadmapService = {
  async getRoadmap(currentRoadmap) {
    await simulateNetworkDelay(500, 750);
    return currentRoadmap || null;
  },

  /**
   * Menyiapkan pratinjau revisi dan dampaknya (estimasi waktu, fokus) SEBELUM disetujui pengguna.
   * Prinsip Human-AI Collaboration: Koko menyiapkan usulan, pengguna yang memutuskan.
   */
  async previewRevision({ answers, currentRoadmap, revisionNote }) {
    await simulateNetworkDelay(550, 780);
    if (!revisionNote || !revisionNote.trim()) {
      throw new Error('Tuliskan catatan perubahan terlebih dahulu agar Koko bisa menyiapkan pratinjau dampaknya.');
    }
    return previewRevisionImpact(answers, currentRoadmap, revisionNote.trim());
  },

  async requestRevision({ answers, revisionNote, currentVersion = 1 }) {
    await simulateNetworkDelay(600, 800);
    if (!revisionNote || !revisionNote.trim()) {
      throw new Error('Tuliskan catatan perubahan terlebih dahulu.');
    }
    return generateRoadmapFromSurvey(answers, revisionNote.trim(), currentVersion + 1);
  },

  async approveRoadmap(roadmap) {
    await simulateNetworkDelay(500, 700);
    return {
      ...roadmap,
      approved: true,
      approvedAt: new Date().toISOString(),
    };
  },
};
