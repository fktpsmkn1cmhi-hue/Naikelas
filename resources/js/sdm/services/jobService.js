import { apiClient } from "./apiClient";

export const jobService = {
    async getJobs({ category = "Semua", city = "Semua", preferredTrack = "", limit = 10 } = {}) {
        const { data } = await apiClient.get("/jobs", {
            params: {
                targetRole: preferredTrack || undefined,
                category: category !== "Semua" ? category : undefined,
                city: city !== "Semua" ? city : undefined,
                limit,
            },
        });
        // Body API: { success, data: { items, source } }
        return data?.data?.items ?? data?.items ?? [];
    },

    async getAiRecommendations() {
        const { data } = await apiClient.get("/jobs/ai-recommendations");
        return data?.data ?? [];
    },
};
