import { apiClient } from './apiClient';

/**
 * Layanan Survei AI real-time melalui Hermes (tanpa data dummy / mock).
 */
export const surveyService = {
  /**
   * Minta 1 pertanyaan berikutnya (step 1..6) dari Hermes berdasarkan riwayat jawaban asli user.
   */
  async getNextQuestion(step, history = []) {
    const { data } = await apiClient.post('/surveys/next-question', {
      step,
      history,
    });
    return data.data;
  },

  /**
   * Simpan seluruh jawaban asli user ke database & minta Hermes membuat analisis + roadmap 5 level.
   */
  async submitSurvey(answers) {
    const { data } = await apiClient.post('/surveys', { answers });
    return {
      surveyRecord: data.data?.survey || data.data,
      analysis: data.data?.analysis || null,
      roadmap: data.data?.roadmap || null,
    };
  },

  /**
   * Ambil survei terakhir user dari database.
   */
  async getLatest() {
    const { data } = await apiClient.get('/surveys/latest');
    return data.data;
  },
};
