import React, { useEffect, useState } from "react";
import { apiClient } from "../services/apiClient";
import PixelCard from "./PixelCard";
import Button from "./Button";

const LEVELS = { fundamental: "Fundamental", medium: "Medium", expert: "Expert" };
const MAX_CHAPTERS = 6;

export default function ModuleVideoPanel({ onCreated }) {
    const [suggestions, setSuggestions] = useState([]);
    const [command, setCommand] = useState("");
    const [selected, setSelected] = useState([]);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadSuggestions = async () => {
        const { data } = await apiClient.get("/admin/module-videos/suggestions");
        setSuggestions(data.data);
    };

    useEffect(() => {
        loadSuggestions().catch((err) => setError(err.message));
    }, []);

    const send = async (url, body) => {
        setBusy(true);
        setMessage("");
        setError("");
        try {
            const { data } = await apiClient.post(url, body);
            setMessage(data.message);
            setCommand("");
            setSelected([]);
            await loadSuggestions();
            onCreated?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const toggle = (id) =>
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );

    const moduleOf = (id) => suggestions.find((item) => item.chapter_id === id)?.module_id;
    const activeModule = selected.length ? moduleOf(selected[0]) : null;

    return (
        <PixelCard variant="paper" animate={false} className="space-y-4">
            <h3 className="font-pixel text-xl m-0">Buat Video dari Modul</h3>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (command.trim()) send("/admin/module-videos/command", { command });
                }}
                className="flex flex-col sm:flex-row gap-2.5"
            >
                <input
                    type="text"
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    placeholder="Buatkan 1 video dari pendahuluan sampai bab 4"
                    aria-label="Perintah pembuatan video"
                    className="y2k-input flex-1"
                />
                <Button type="submit" loading={busy} disabled={!command.trim()}>
                    Jalankan
                </Button>
            </form>

            {message && <p className="text-sm m-0 text-green-700">{message}</p>}
            {error && <p className="text-sm m-0 text-red-600">{error}</p>}

            <div className="space-y-2">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="text-sm font-semibold">
                        Centang bab yang mau digabung jadi 1 video (maksimal {MAX_CHAPTERS})
                    </div>
                    <Button
                        size="sm"
                        loading={busy}
                        disabled={selected.length === 0}
                        onClick={() => send("/admin/module-videos", { chapter_ids: selected })}
                    >
                        Buat 1 Video ({selected.length} bab)
                    </Button>
                </div>

                {suggestions.length === 0 && (
                    <p className="text-sm m-0">
                        Belum ada bab. Upload dan publikasikan modul di menu Modul.
                    </p>
                )}

                <div className="space-y-2 max-h-96 overflow-y-auto" data-lenis-prevent>
                    {suggestions.map((item) => {
                        const checked = selected.includes(item.chapter_id);
                        const blocked =
                            !checked &&
                            (selected.length >= MAX_CHAPTERS ||
                                (activeModule !== null && item.module_id !== activeModule));

                        return (
                            <label
                                key={item.chapter_id}
                                className="y2k-subpanel p-3 flex items-center gap-3 cursor-pointer"
                                style={{ opacity: blocked ? 0.5 : 1 }}
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={blocked || busy}
                                    onChange={() => toggle(item.chapter_id)}
                                />
                                <span className="text-sm">
                                    <strong>{item.title}</strong>
                                    <span className="block text-xs">
                                        {item.field} · {LEVELS[item.level]}
                                        {item.has_video ? " · sudah ada video" : ""}
                                    </span>
                                </span>
                            </label>
                        );
                    })}
                </div>
            </div>
        </PixelCard>
    );
}
