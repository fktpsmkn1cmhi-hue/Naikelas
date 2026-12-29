import { apiClient } from "./apiClient";

/**
 * Layanan REST API untuk fitur Video Materi Otomatis (Admin & User).
 * Tidak ada API key AI di frontend — seluruh proses AI terjadi di Laravel queue worker.
 */
export const videoMaterialService = {
    // --- ADMIN ---
    async adminList() {
        const { data } = await apiClient.get("/admin/video-materials");
        return data.data || [];
    },

    async adminCreate({ title, source_content }) {
        const { data } = await apiClient.post("/admin/video-materials", {
            title,
            source_content,
        });
        return data;
    },

    async adminShow(id) {
        const { data } = await apiClient.get(`/admin/video-materials/${id}`);
        return data.data;
    },

    async adminRetry(id) {
        const { data } = await apiClient.post(`/admin/video-materials/${id}/retry`);
        return data;
    },

    async adminPublish(id) {
        const { data } = await apiClient.post(`/admin/video-materials/${id}/publish`);
        return data;
    },

    async adminUnpublish(id) {
        const { data } = await apiClient.post(`/admin/video-materials/${id}/unpublish`);
        return data;
    },

    async adminDelete(id) {
        const { data } = await apiClient.delete(`/admin/video-materials/${id}`);
        return data;
    },

    // --- USER (hanya baca materi terbit, tidak pernah memicu AI) ---
    async listPublished() {
        const { data } = await apiClient.get("/video-materials");
        return data.data || [];
    },

    async getPublished(id) {
        const { data } = await apiClient.get(`/video-materials/${id}`);
        return data.data;
    },
};
