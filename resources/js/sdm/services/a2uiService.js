import { apiClient } from "./apiClient";

/**
 * Layanan A2UI frontend -> berbicara dengan endpoint Laravel `/api/sdm/a2ui/*`.
 * Tidak ada API key Gemini di sisi React.
 */
export const a2uiService = {
    async generateUi({ prompt, surfaceId = "naikelas_ai_surface", useDemo = false }) {
        const { data } = await apiClient.post("/sdm/a2ui/generate", {
            prompt,
            surface_id: surfaceId,
            use_demo: useDemo,
        });
        return data;
    },

    async sendAction({ surfaceId, action }) {
        const { data } = await apiClient.post("/sdm/a2ui/action", {
            surface_id: surfaceId,
            action,
        });
        return data;
    },
};
