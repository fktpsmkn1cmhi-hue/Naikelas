import React, { useState } from "react";
import { a2uiService } from "../services/a2uiService";
import A2uiRenderer from "../components/A2uiRenderer";
import PixelWindow from "../components/PixelWindow";
import Button from "../components/Button";
import Badge from "../components/Badge";
import { ComputerIcon } from "../components/OfficeIcons";

const PRESET_PROMPTS = [
    "Buatkan kartu persetujuan roadmap belajar Web Developer 5 level",
    "Buatkan form interaktif untuk mengisi target karier dan kesiapan belajar",
];

export default function A2uiPlaygroundPage() {
    const [prompt, setPrompt] = useState(PRESET_PROMPTS[0]);
    const [useDemo, setUseDemo] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [agentText, setAgentText] = useState("");
    const [source, setSource] = useState("");
    const [messages, setMessages] = useState([]);
    const [actionLog, setActionLog] = useState([]);

    const handleGenerate = async (e) => {
        if (e) e.preventDefault();
        if (!prompt.trim()) return;
        setLoading(true);
        setError("");
        try {
            const res = await a2uiService.generateUi({
                prompt: prompt.trim(),
                surfaceId: `naikelas_ui_${Date.now()}`,
                useDemo,
            });
            setSource(res.source || "demo");
            setAgentText(res.text || "");
            setMessages(res.messages || []);
        } catch (err) {
            setError(
                err?.response?.data?.error || err?.message || "Gagal meminta UI A2UI dari server.",
            );
        } finally {
            setLoading(false);
        }
    };

    const handleA2uiAction = async ({ surfaceId, name, context }) => {
        setActionLog((prev) => [
            { id: Date.now(), name, context, time: new Date().toLocaleTimeString("id-ID") },
            ...prev.slice(0, 6),
        ]);
        try {
            const res = await a2uiService.sendAction({
                surfaceId,
                action: { name, context },
            });
            if (res.text) setAgentText(res.text);
            if (Array.isArray(res.messages) && res.messages.length > 0) {
                setMessages(res.messages);
            }
        } catch (err) {
            setError(err?.response?.data?.error || err?.message || "Gagal memproses aksi A2UI.");
        }
    };

    return (
        <div className="space-y-6">
            <PixelWindow
                title="a2ui_renderer_v1.app — Naikelas Agent-to-UI"
                tone="blue"
                icon={<ComputerIcon className="w-4 h-4" />}
                rightSlot={
                    source && (
                        <Badge tone={source === "gemini" ? "mint" : "butter"}>
                            Sumber: {source}
                        </Badge>
                    )
                }
                statusLeft="Protokol A2UI v1.0 (Basic Catalog)"
                statusRight="@a2ui/react + Laravel"
            >
                <div className="space-y-5">
                    <div className="space-y-1">
                        <h1 className="font-pixel text-2xl sm:text-3xl m-0">
                            Integrasi A2UI Interaktif Naikelas
                        </h1>
                        <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                            Agen backend mengirim JSON deklaratif A2UI v1.0, lalu{" "}
                            <code>A2uiRenderer</code> merendernya menjadi UI interaktif tanpa
                            menjalankan kode eksternal.
                        </p>
                    </div>

                    <form onSubmit={handleGenerate} className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                            {PRESET_PROMPTS.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setPrompt(preset)}
                                    className="y2k-tab text-xs"
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5">
                            <label htmlFor="a2ui-prompt" className="sr-only">
                                Prompt A2UI
                            </label>
                            <input
                                id="a2ui-prompt"
                                type="text"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Minta Sky membuat kartu atau formulir interaktif..."
                                className="y2k-input flex-1"
                                required
                            />
                            <Button type="submit" variant="primary" loading={loading}>
                                Hasilkan UI A2UI
                            </Button>
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                            <input
                                type="checkbox"
                                checked={useDemo}
                                onChange={(e) => setUseDemo(e.target.checked)}
                                className="h-4 w-4 accent-[var(--cobalt-primary)]"
                            />
                            <span>
                                Pakai respons Demo A2UI (matikan untuk memanggil Gemini API
                                langsung)
                            </span>
                        </label>
                    </form>

                    {error && (
                        <div
                            role="alert"
                            className="p-3 rounded-[8px] text-sm"
                            style={{
                                backgroundColor: "var(--stamp-blush-bg)",
                                color: "var(--stamp-blush-ink)",
                                border: "1px solid var(--stamp-blush-border)",
                            }}
                        >
                            {error}
                        </div>
                    )}

                    {agentText && (
                        <div
                            className="p-3 rounded-[8px] text-sm font-medium"
                            style={{
                                backgroundColor: "var(--cobalt-tint)",
                                color: "var(--cobalt-ink)",
                            }}
                        >
                            <strong>Sky:</strong> {agentText}
                        </div>
                    )}

                    {/* Area Render A2UI v1.0 */}
                    <A2uiRenderer
                        messages={messages}
                        onAction={handleA2uiAction}
                        emptyText="Klik tombol 'Hasilkan UI A2UI' di atas untuk melihat komponen interaktif yang dibuat oleh backend."
                    />

                    {/* Log Aksi Interaktif dari Komponen A2UI */}
                    {actionLog.length > 0 && (
                        <div className="y2k-subpanel p-3.5 space-y-2">
                            <div
                                className="text-xs font-bold"
                                style={{ color: "var(--stapler-ink)" }}
                            >
                                Riwayat Aksi A2UI yang Dikirim ke Backend
                            </div>
                            <ul
                                className="space-y-1 text-xs font-mono list-none p-0 m-0"
                                style={{ color: "var(--graphite-secondary)" }}
                            >
                                {actionLog.map((item) => (
                                    <li key={item.id}>
                                        [{item.time}] <strong>{item.name}</strong> —{" "}
                                        {JSON.stringify(item.context)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </PixelWindow>
        </div>
    );
}
