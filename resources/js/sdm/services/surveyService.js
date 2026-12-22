import { apiClient } from './apiClient';
import { SURVEY_QUESTIONS } from '../mocks/mockData';

export const surveyService = {
  /**
   * Pertanyaan survei tetap statis dari frontend (tidak perlu endpoint).
   */
  async getQuestions() {
    return SURVEY_QUESTIONS;
  },

  /**
   * Simpan jawaban survei ke backend.
   */
  async submitSurvey(answers) {
    const { data } = await apiClient.post('/surveys', { answers });
    return { surveyRecord: data };
  },

  /**
   * Ambil survei terakhir user.
   */
  async getLatest() {
    const { data } = await apiClient.get('/surveys/latest');
    return data;
  },
};
