import { simulateNetworkDelay } from './apiClient';
import { SURVEY_QUESTIONS, generateRoadmapFromSurvey } from '../mocks/mockData';

export const surveyService = {
  async getQuestions() {
    await simulateNetworkDelay(500, 700);
    return SURVEY_QUESTIONS;
  },

  async submitSurvey(answers) {
    await simulateNetworkDelay(650, 800);
    const roadmap = generateRoadmapFromSurvey(answers, '', 1);
    const surveyRecord = {
      id: `srv-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      answers,
    };
    return { surveyRecord, roadmap };
  },
};
