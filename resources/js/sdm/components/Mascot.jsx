import React from "react";

const SKY_SPRITES = {
    greeting: "/maskot/sky_senang.png",
    semangat: "/maskot/sky_senang.png",
    cheering: "/maskot/sky_senang.png",
    happy: "/maskot/sky_dapetide.png",
    ide: "/maskot/sky_dapetide.png",
    thinking: "/maskot/sky_bingung.png",
    berpikir: "/maskot/sky_bingung.png",
    menunjuk: "/maskot/sky_buka.png",
    netral: "/maskot/sky_diem_netral.png",
    dashboard: "/maskot/dashboard.png",
};

/**
 * Maskot AI Naikelas "Sky" — menggunakan sprite PNG resmi dari public/maskot/.
 * Tinggi konsisten dengan posisi kaki sejajar di bawah (object-contain object-bottom).
 * Ekspresi: 'greeting' | 'thinking' | 'happy' | 'cheering' | 'netral' | 'menunjuk' | 'ide' | 'semangat' | 'berpikir' | 'dashboard'
 */
export default function Mascot({
    mood = "greeting",
    size = 84,
    label = "Sky, asisten karier Naikelas",
    className = "",
}) {
    const src = SKY_SPRITES[mood] || SKY_SPRITES.greeting;

    return (
        <div
            className={`inline-flex items-end justify-center shrink-0 select-none ${className}`}
            style={{ width: size, height: size }}
            role="img"
            aria-label={label}
        >
            <img
                src={src}
                alt={label}
                draggable={false}
                className="w-full h-full object-contain object-bottom"
                style={{ imageRendering: "pixelated" }}
            />
        </div>
    );
}
