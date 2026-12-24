import { sessionClient } from "./apiClient";

function errorMessage(err, fallback) {
    return err?.response?.data?.message || err?.message || fallback;
}

export const authService = {
    async login({ email, password }) {
        try {
            const { data } = await sessionClient.post("/auth/login", { email, password });
            return { user: data.user };
        } catch (err) {
            throw new Error(errorMessage(err, "Gagal masuk. Periksa kembali data kamu."));
        }
    },

    async register({ name, email, password }) {
        try {
            const { data } = await sessionClient.post("/auth/register", { name, email, password });
            return { user: data.user };
        } catch (err) {
            throw new Error(errorMessage(err, "Gagal mendaftar. Coba periksa isianmu."));
        }
    },

    async logout() {
        try {
            await sessionClient.post("/auth/logout");
        } catch (err) {
            // Jangan biarkan kegagalan jaringan menggantung konfirmasi keluar;
            // state lokal tetap dibersihkan agar UI konsisten.
            console.warn("Logout gagal, state lokal tetap dibersihkan.", err);
        }
    },

    async getCurrentUser() {
        const { data } = await sessionClient.get("/auth/me");
        return data.user ?? null;
    },
};
