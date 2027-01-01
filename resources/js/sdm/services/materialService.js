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
   * Mulai generate video pembelajaran Sky (Gemini + FLUX hemat kuota + Gemini TTS) via queue.
   * Set force=true hanya jika ingin memperbarui cache versi lama.
   */
  async generateLevelLesson(levelId, { force = false } = {}) {
    const { data } = await apiClient.post(`/roadmap-levels/${levelId}/lesson/generate`, {
      force,
    });
    return data.data;
  },

  async downloadLevelPdf(levelId) {
    const response = await apiClient.get(`/roadmap-levels/${levelId}/pdf`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `materi-level-${levelId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
