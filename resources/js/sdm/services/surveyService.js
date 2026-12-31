import { apiClient } from './apiClient';

/**
 * Layanan Survei & Pembuatan Roadmap 5 Level.
 * Pertanyaan survei + alur level & tes dikerjakan oleh KODE;
 * Gemini hanya dipanggil di Langkah 6 saat POST /api/surveys.
 */
export const surveyService = {
  async submitSurvey(answers, placement = null) {
    const payload = placement ? { answers, placement } : { answers };
    const { data } = await apiClient.post('/surveys', payload);
    return {
      surveyRecord: data.data?.survey || data.data,
      analysis: data.data?.analysis || null,
      roadmap: data.data?.roadmap || null,
    };
  },

  async getLatest() {
    const { data } = await apiClient.get('/surveys/latest');
    return data.data;
  },
};
