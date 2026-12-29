import { simulateNetworkDelay } from "./apiClient";
import { PORTFOLIO_PROJECT_SUGGESTIONS } from "../mocks/mockData";

export const portfolioService = {
    async getSuggestion(trackName) {
        await simulateNetworkDelay(500, 700);
        return (
            PORTFOLIO_PROJECT_SUGGESTIONS[trackName] ||
            PORTFOLIO_PROJECT_SUGGESTIONS["Web & Aplikasi Digital"]
        );
    },

    /**
     * Sky meninjau link atau gambar kiriman pengguna, lalu menyiapkan masukan
     * serta draf deskripsi yang bebas diedit sebelum disimpan pengguna.
     */
    async reviewSubmission({ trackName, title, artifactUrl, artifactType, exercisesCount = 0 }) {
        await simulateNetworkDelay(600, 800);
        if (!title?.trim() || !artifactUrl?.trim()) {
            throw new Error("Lengkapi judul proyek dan tautan/nama gambar terlebih dahulu.");
        }

        const suggestion =
            PORTFOLIO_PROJECT_SUGGESTIONS[trackName] ||
            PORTFOLIO_PROJECT_SUGGESTIONS["Web & Aplikasi Digital"];

        const feedback = [
            `Judul "${title.trim()}" sudah langsung menjelaskan bentuk karya yang dibuat.`,
            artifactType === "image"
                ? "Lampiran gambar membantu rekruter melihat hasil visualmu dalam beberapa detik pertama."
                : "Tautan langsung memudahkan rekruter mencoba karyamu tanpa perlu mengunduh berkas.",
            "Saran Sky: tambahkan 1 kalimat tentang kendala yang berhasil kamu selesaikan saat mengerjakan proyek ini.",
        ];

        const draftDescription = suggestion.draftTemplate(title.trim(), exercisesCount);

        return {
            feedback,
            draftDescription,
        };
    },

    async savePortfolioItem(item) {
        await simulateNetworkDelay(500, 700);
        return {
            ...item,
            id: `pf-${Date.now()}`,
            savedAt: new Date().toISOString(),
        };
    },
};
