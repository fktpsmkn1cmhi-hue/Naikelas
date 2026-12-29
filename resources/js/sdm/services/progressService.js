import { apiClient } from "./apiClient";

export const progressService = {
    async getProfile() {
        const { data } = await apiClient.get("/profile");
        return data;
    },

    async updateProfile(payload) {
        const { data } = await apiClient.put("/profile", payload);
        return data;
    },

    async getProgress() {
        const { data } = await apiClient.get("/progress");
        return data;
    },

    async completeLevel(roadmapLevelId, score) {
        const { data } = await apiClient.post("/progress/complete-level", {
            roadmap_level_id: roadmapLevelId,
            score,
        });
        return data;
    },

    async getStreak() {
        const { data } = await apiClient.get("/streak");
        return data;
    },
};
