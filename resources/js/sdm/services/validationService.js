import { VALIDATION_QUESTIONS } from "../mocks/mockData";

export const validationService = {
    async getAssessmentQuestions() {
        return VALIDATION_QUESTIONS;
    },

    async submitAssessment(selectedAnswers) {
        let correctCount = 0;
        const reviewLevelsMap = new Map();

        VALIDATION_QUESTIONS.forEach((q) => {
            if (selectedAnswers[q.id] === q.correctIndex) {
                correctCount += 1;
            } else {
                reviewLevelsMap.set(q.levelRef, q.levelTitle);
            }
        });

        const score = Math.round((correctCount / VALIDATION_QUESTIONS.length) * 100);
        const passed = score >= 70;

        return {
            score,
            correctCount,
            total: VALIDATION_QUESTIONS.length,
            passed,
            recommendedReview: Array.from(reviewLevelsMap.entries()).map(([level, title]) => ({
                level,
                title,
            })),
            evaluatedAt: new Date().toISOString(),
        };
    },
};
