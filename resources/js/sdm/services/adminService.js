import { apiClient } from "./apiClient";

export const adminService = {
    // Dashboard
    async getDashboard() {
        const { data } = await apiClient.get("/admin/dashboard");
        return data;
    },

    // Users
    async getUsers({ page = 1, perPage = 15, search = "" } = {}) {
        const { data } = await apiClient.get("/admin/users", {
            params: { page, per_page: perPage, search: search || undefined },
        });
        return data;
    },

    async updateUserRole(userId, role) {
        const { data } = await apiClient.patch(`/admin/users/${userId}`, { role });
        return data;
    },

    async updateUserQuota(userId, aiQuota) {
        const { data } = await apiClient.patch(`/admin/users/${userId}/quota`, {
            ai_quota: aiQuota,
        });
        return data;
    },

    // Jobs
    async getJobs({ page = 1, perPage = 15, search = "", track = "" } = {}) {
        const { data } = await apiClient.get("/admin/jobs", {
            params: {
                page,
                per_page: perPage,
                search: search || undefined,
                track: track || undefined,
            },
        });
        return data;
    },

    async createJob(payload) {
        const { data } = await apiClient.post("/admin/jobs", payload);
        return data;
    },

    async updateJob(jobId, payload) {
        const { data } = await apiClient.put(`/admin/jobs/${jobId}`, payload);
        return data;
    },

    async deleteJob(jobId) {
        const { data } = await apiClient.delete(`/admin/jobs/${jobId}`);
        return data;
    },

    // Activity Logs
    async getActivityLogs({
        page = 1,
        perPage = 20,
        userId = "",
        toolName = "",
        dateFrom = "",
        dateTo = "",
    } = {}) {
        const { data } = await apiClient.get("/admin/activity-logs", {
            params: {
                page,
                per_page: perPage,
                user_id: userId || undefined,
                tool_name: toolName || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
            },
        });
        return data;
    },

    // Stats
    async getStats() {
        const { data } = await apiClient.get("/admin/stats");
        return data;
    },

    // Export
    exportUsersUrl() {
        return `${apiClient.defaults.baseURL}/admin/export/users`;
    },

    exportStatsUrl() {
        return `${apiClient.defaults.baseURL}/admin/export/stats`;
    },
};
