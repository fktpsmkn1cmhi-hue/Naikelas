import { apiClient } from './apiClient';

export const materialService = {
  async getMaterials(roadmap) {
    if (!roadmap || !roadmap.id) return [];
    const { data } = await apiClient.get(`/roadmaps/${roadmap.id}/materials`);
    return Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  },

  async toggleCompleteItem(itemId, currentlyCompleted) {
    return { itemId, completed: !currentlyCompleted };
  },

  /**
   * Ambil cache video pembelajaran Sky untuk 1 level roadmap (tidak memicu AI).
   */
  async getLevelLesson(levelId) {
    const { data } = await apiClient.get(`/roadmap-levels/${levelId}/lesson`);
    return data.data;
  },

  /**
   * Mulai generate video pembelajaran Sky (Hermes + FLUX + Gemini TTS) via queue jika belum ter-cache.
   */
  async generateLevelLesson(levelId) {
    const { data } = await apiClient.post(`/roadmap-levels/${levelId}/lesson/generate`);
    return data.data;
  },
};
