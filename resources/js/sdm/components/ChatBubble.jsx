import React from "react";
import Mascot from "./Mascot";

/**
 * Gelembung chat bergaya komik lembut untuk percakapan survei bersama Sky.
 */
export default function ChatBubble({ sender = "ai", text, isTyping = false, mood = "greeting" }) {
    const isAI = sender === "ai";

    return (
        <div className={`flex items-end gap-2.5 ${isAI ? "justify-start" : "justify-end"}`}>
            {isAI && <Mascot mood={isTyping ? "thinking" : mood} size={44} />}

            <div
                style={
                    isAI
                        ? {
                              backgroundColor: "var(--paper-raised)",
                              color: "var(--stapler-ink)",
                              border: "2px solid var(--stapler-ink)",
                              boxShadow: "3px 3px 0 0 var(--pixel-shadow-solid)",
                          }
                        : {
                              backgroundColor: "var(--cobalt-primary)",
                              color: "var(--cobalt-on-solid)",
                              border: "2px solid var(--stapler-ink)",
                              boxShadow: "3px 3px 0 0 var(--pixel-shadow-solid)",
                          }
                }
                className={`max-w-[84%] sm:max-w-[74%] rounded-[12px] px-4 py-2.5 text-sm sm:text-[15px] leading-relaxed ${
                    isAI ? "rounded-bl-[2px]" : "rounded-br-[2px]"
                }`}
            >
                {isTyping ? (
                    <div className="flex items-center gap-1.5 py-1" aria-label="AI sedang mengetik">
                        <span
                            className="text-xs mr-1 font-semibold"
                            style={{ color: "var(--graphite-secondary)" }}
                        >
                            Sky sedang mengetik
                        </span>
                        <span className="typing-dot" />
                        <span className="typing-dot" />
                        <span className="typing-dot" />
                    </div>
                ) : (
                    <p className="m-0 whitespace-pre-line">{text}</p>
                )}
            </div>
        </div>
    );
}
