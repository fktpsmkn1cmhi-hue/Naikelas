import { apiClient } from "./apiClient";
import { previewRevisionImpact } from "../mocks/mockData";

export const roadmapService = {
    /**
     * Ambil roadmap aktif (approved) dari backend.
     */
    async getActiveRoadmap() {
        try {
            const { data } = await apiClient.get("/roadmaps/active");
            return data?.data || data;
        } catch (err) {
            if (err.status === 404) return null;
            throw err;
        }
    },

    async getRoadmap(roadmapOrId) {
        if (roadmapOrId && typeof roadmapOrId === "object") {
            return roadmapOrId;
        }
        try {
            const { data } = await apiClient.get("/roadmaps/active");
            return data?.data || data;
        } catch (err) {
            if (err.status === 404) return null;
            throw err;
        }
    },

    /**
     * Setujui roadmap di backend -> otomatis menjadwalkan queue pembuatan materi & video bertahap per level.
     */
    async approveRoadmap(roadmap) {
        if (roadmap?.pendingApprovalId) {
            const { data } = await apiClient.post(
                `/agent/approvals/${roadmap.pendingApprovalId}/decision`,
                { decision: "approved" },
            );
            return { ...roadmap, approved: true, ...data };
        }

        const numericId = Number(roadmap?.id);
        if (Number.isInteger(numericId) && numericId > 0) {
            const { data } = await apiClient.post(`/roadmaps/${numericId}/approve`);
            return {
                ...roadmap,
                approved: true,
                queuedLevels: data?.queued_levels ?? 0,
                approveMessage: data?.message || "",
            };
        }

        return { ...roadmap, approved: true };
    },

    /**
     * Pratinjau revisi — masih client-side karena belum ada endpoint revisi di backend.
     */
    async previewRevision({ answers, currentRoadmap, revisionNote }) {
        if (!revisionNote || !revisionNote.trim()) {
            throw new Error(
                "Tuliskan catatan perubahan terlebih dahulu agar Sky bisa menyiapkan pratinjau dampaknya.",
            );
        }
        return previewRevisionImpact(answers, currentRoadmap, revisionNote.trim());
    },
};
