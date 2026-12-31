import { apiClient } from './apiClient';

/**
 * Layanan alur pilih materi, level, dan tes penempatan (100% dikerjakan KODE, tanpa Gemini).
 */
export const placementService = {
  // --- USER ---
  async getFields() {
    const { data } = await apiClient.get('/placement/fields');
    return data.data || [];
  },

  async getQuestions({ category, field }) {
    const { data } = await apiClient.post('/placement/questions', {
      category,
      field: field || null,
    });
    return data.data || [];
  },

  async evaluate({ field, category, answers }) {
    const { data } = await apiClient.post('/placement/evaluate', {
      field,
      category,
      answers,
    });
    return data.data;
  },

  // --- ADMIN ---
  async adminListQuestions(params = {}) {
    const { data } = await apiClient.get('/admin/placement-questions', { params });
    return data.data || [];
  },

  async adminCreateQuestion(payload) {
    const { data } = await apiClient.post('/admin/placement-questions', payload);
    return data.data;
  },

  async adminDeleteQuestion(id) {
    const { data } = await apiClient.delete(`/admin/placement-questions/${id}`);
    return data;
  },
};
