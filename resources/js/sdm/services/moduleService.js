import { apiClient } from "./apiClient";

export const moduleService = {
    async list() {
        const { data } = await apiClient.get("/admin/modules");
        return data.data;
    },

    async show(id) {
        const { data } = await apiClient.get(`/admin/modules/${id}`);
        return data.data;
    },

    async upload(formData) {
        // Header ini wajib: tanpa ini axios mengubah FormData menjadi JSON
        const { data } = await apiClient.post("/admin/modules", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return data.data;
    },

    async publish(id) {
        await apiClient.post(`/admin/modules/${id}/publish`);
    },

    async unpublish(id) {
        await apiClient.post(`/admin/modules/${id}/unpublish`);
    },

    async remove(id) {
        await apiClient.delete(`/admin/modules/${id}`);
    },
};
