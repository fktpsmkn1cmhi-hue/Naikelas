import React, { useEffect, useRef, useState } from "react";
import { MessageProcessor } from "@a2ui/web_core";
import { basicCatalog, injectBasicCatalogStyles } from "@a2ui/web_core/catalogs/basic/v1";
import { A2uiSurface } from "@a2ui/react";
import { validateA2uiMessages } from "../a2ui/agentHelper";

let stylesInjected = false;

/**
 * Komponen Renderer React reusable untuk protokol A2UI v1.0.
 *
 * Props:
 * - messages: Array<AgentToRendererMessage> (createSurface / updateComponents / updateDataModel)
 * - onAction: ({ surfaceId, name, context }) => void | Promise<void>
 * - emptyText: teks saat belum ada surface aktif
 */
export default function A2uiRenderer({
    messages = [],
    onAction,
    emptyText = "Belum ada UI A2UI yang diterima dari agen.",
    className = "",
}) {
    const onActionRef = useRef(onAction);
    onActionRef.current = onAction;

    const [renderError, setRenderError] = useState("");

    // Injeksi gaya bawaan Basic Catalog sekali saja
    useEffect(() => {
        if (!stylesInjected) {
            injectBasicCatalogStyles();
            stylesInjected = true;
        }
    }, []);

    // Buat satu instance MessageProcessor v1.0 beserta actionHandler
    const [processor] = useState(
        () =>
            new MessageProcessor(
                [basicCatalog],
                async (action) => {
                    if (typeof onActionRef.current === "function") {
                        await onActionRef.current({
                            surfaceId: action.surfaceId,
                            name: action.name,
                            context: action.context || {},
                        });
                    }
                },
                { version: "v1.0" },
            ),
    );

    // Sinkronisasi daftar surface aktif
    const [surfaces, setSurfaces] = useState(() => Array.from(processor.getSurfaces().values()));

    useEffect(() => {
        const sync = () => setSurfaces(Array.from(processor.getSurfaces().values()));
        const createdSub = processor.onSurfaceCreated(sync);
        const deletedSub = processor.onSurfaceDeleted(sync);
        return () => {
            createdSub.unsubscribe();
            deletedSub.unsubscribe();
        };
    }, [processor]);

    // Proses pesan baru setiap kali `messages` berubah
    useEffect(() => {
        if (!Array.isArray(messages) || messages.length === 0) return;

        // Validasi opsional via @a2ui/agent untuk payload lengkap (yang memuat createSurface)
        const hasCreate = messages.some((m) => m && "createSurface" in m);
        if (hasCreate) {
            const check = validateA2uiMessages(messages);
            if (!check.valid) {
                setRenderError(check.error || "Payload A2UI tidak valid.");
                return;
            }
        }

        const errors = processor.processMessagesWithErrors(messages);
        if (errors.length > 0) {
            setRenderError(errors[0]?.error?.message || "Gagal merender pesan A2UI.");
        } else {
            setRenderError("");
        }
        setSurfaces(Array.from(processor.getSurfaces().values()));
    }, [messages, processor]);

    return (
        <div
            className={`space-y-3 ${className}`}
            style={{
                "--a2ui-color-primary": "#2F6FE0",
                "--a2ui-color-on-primary": "#FFFFFF",
                "--a2ui-color-surface": "#FDF5DF",
                "--a2ui-color-on-surface": "#33202E",
            }}
        >
            {renderError && (
                <div
                    role="alert"
                    className="p-3 rounded-[8px] text-xs sm:text-sm font-semibold"
                    style={{
                        backgroundColor: "var(--stamp-blush-bg)",
                        color: "var(--stamp-blush-ink)",
                        border: "1px solid var(--stamp-blush-border)",
                    }}
                >
                    Validasi A2UI gagal: {renderError}
                </div>
            )}

            {surfaces.length === 0 ? (
                <div
                    className="p-5 rounded-[8px] text-center text-sm"
                    style={{
                        backgroundColor: "var(--manila-folder)",
                        color: "var(--graphite-secondary)",
                        border: "1px dashed var(--hairline-strong)",
                    }}
                >
                    {emptyText}
                </div>
            ) : (
                <div className="space-y-4">
                    {surfaces.map((surface) => (
                        <div
                            key={surface.id}
                            className="p-4 rounded-[10px]"
                            style={{
                                backgroundColor: "var(--ivory-paper)",
                                border: "2px solid var(--stapler-ink)",
                                boxShadow: "4px 4px 0 var(--pixel-shadow-solid)",
                            }}
                        >
                            <A2uiSurface surface={surface} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
