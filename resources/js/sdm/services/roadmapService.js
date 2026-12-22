import { apiClient } from './apiClient';
import { previewRevisionImpact } from '../mocks/mockData';

export const roadmapService = {
  /**
   * Ambil roadmap aktif (approved) dari backend.
   */
  async getActiveRoadmap() {
    try {
      const { data } = await apiClient.get('/roadmaps/active');
      return data;
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  },

  /**
   * Pratinjau revisi — masih client-side karena belum ada endpoint revisi di backend.
   * Akan dipindahkan ke backend saat endpoint revisi tersedia.
   */
  async previewRevision({ answers, currentRoadmap, revisionNote }) {
    if (!revisionNote || !revisionNote.trim()) {
      throw new Error('Tuliskan catatan perubahan terlebih dahulu agar Koko bisa menyiapkan pratinjau dampaknya.');
    }
    return previewRevisionImpact(answers, currentRoadmap, revisionNote.trim());
  },
};
