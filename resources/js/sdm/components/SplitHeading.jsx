import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Judul section dengan animasi huruf-per-huruf berbasis GSAP + ScrollTrigger.
 * Aksesibel: screen reader membaca atribut `aria-label` utuh; elemen karakter ditandai `aria-hidden`.
 * Hanya berjalan sekali saat masuk viewport (`once: true`) dan menghormati prefers-reduced-motion.
 */
export default function SplitHeading({
    as: Tag = "h2",
    children,
    className = "",
    id,
    immediate = false,
}) {
    const headingRef = useRef(null);
    const text = typeof children === "string" ? children : "";

    useGSAP(
        () => {
            const el = headingRef.current;
            if (!el) return;

            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const chars = el.querySelectorAll(".split-char");
            if (reduced || chars.length === 0) return;

            gsap.fromTo(
                chars,
                { opacity: 0, yPercent: 38 },
                {
                    opacity: 1,
                    yPercent: 0,
                    duration: 0.42,
                    stagger: 0.018,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    ...(immediate
                        ? {}
                        : {
                              scrollTrigger: {
                                  trigger: el,
                                  start: "top 88%",
                                  once: true,
                              },
                          }),
                },
            );
        },
        { scope: headingRef, dependencies: [text, immediate] },
    );

    // Pecah per kata lalu per karakter agar pemenggalan baris tetap alami
    const words = text.split(" ");

    return (
        <Tag ref={headingRef} id={id} aria-label={text} className={className}>
            {words.map((word, wIdx) => (
                <React.Fragment key={`${word}-${wIdx}`}>
                    <span className="split-word" aria-hidden="true">
                        {Array.from(word).map((char, cIdx) => (
                            <span key={`${wIdx}-${cIdx}`} className="split-char">
                                {char}
                            </span>
                        ))}
                    </span>
                    {wIdx < words.length - 1 ? " " : ""}
                </React.Fragment>
            ))}
        </Tag>
    );
}
