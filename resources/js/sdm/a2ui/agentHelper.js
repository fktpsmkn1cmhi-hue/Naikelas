import { MessageProcessor } from "@a2ui/web_core";
import { basicCatalog } from "@a2ui/web_core/catalogs/basic/v1";

/**
 * Validasi daftar pesan A2UI v1.0 di sisi browser menggunakan
 * `MessageProcessor` + `basicCatalog` dari `@a2ui/web_core`
 * (aman untuk browser tanpa dependensi Node `fs`/`path`).
 *
 * Untuk validasi/orkestrasi agen berbasis Node.js (`@a2ui/agent`),
 * lihat `scripts/a2ui-agent-verify.mjs`.
 *
 * @param {Array<object>} messages
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateA2uiMessages(messages) {
    if (!Array.isArray(messages) || messages.length === 0) {
        return { valid: false, error: "Payload A2UI kosong." };
    }

    try {
        const validator = new MessageProcessor([basicCatalog]);
        const errors = validator.processMessagesWithErrors(messages);
        if (errors.length > 0) {
            return {
                valid: false,
                error: errors.map((item) => item?.message || String(item)).join("; "),
            };
        }
        return { valid: true };
    } catch (err) {
        return {
            valid: false,
            error: err?.message || "Payload A2UI tidak lolos validasi skema v1.0.",
        };
    }
}

export { basicCatalog };
