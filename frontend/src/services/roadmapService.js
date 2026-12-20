import { simulateNetworkDelay } from './apiClient';
import { generateRoadmapFromSurvey } from '../mocks/mockData';

export const roadmapService = {
  async getRoadmap(currentRoadmap) {
    await simulateNetworkDelay(500, 750);
    return currentRoadmap || null;
  },

  async requestRevision({ answers, revisionNote, currentVersion = 1 }) {
    await simulateNetworkDelay(650, 800);
    if (!revisionNote || !revisionNote.trim()) {
      throw new Error('Tuliskan catatan perubahan terlebih dahulu agar Koko bisa merevisi roadmap.');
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
