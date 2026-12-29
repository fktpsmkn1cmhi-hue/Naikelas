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
        return data.items;
    },
};
