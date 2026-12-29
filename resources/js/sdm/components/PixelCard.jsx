import React from "react";
import { motion, useReducedMotion } from "motion/react";

const VARIANT_CLASS = {
    paper: "pixel-card-paper",
    cream: "pixel-card-cream",
    blue: "pixel-card-blue",
    mint: "pixel-card-mint",
    lavender: "pixel-card-lavender",
    pink: "pixel-card-pink",
    sticky: "pixel-card-sticky",
};

const PADDING_CLASS = {
    sm: "p-3.5",
    md: "p-4 sm:p-5",
    lg: "p-5 sm:p-6",
};

const EASE_OUT = [0.23, 1, 0.32, 1];

/**
 * Komponen dasar tunggal PixelCard untuk SELURUH card di aplikasi Naikelas.
 * - Sudut berundak halus (stepped corners 2-3px), border pixel, dan bayangan pixel offset solid.
 * - Animasi masuk & hover memakai `motion/react` (menghormati prefers-reduced-motion).
 * - Mendukung variasi warna via `variant`, padding via `padding`, dan state interaktif/fokus.
 */
export default function PixelCard({
    children,
    variant = "paper",
    padding = "md",
    interactive = false,
    animate = true,
    staggerIndex = 0,
    className = "",
    ...props
}) {
    const prefersReduced = useReducedMotion();
    const variantClass = VARIANT_CLASS[variant] || VARIANT_CLASS.paper;
    const paddingClass = PADDING_CLASS[padding] || PADDING_CLASS.md;
    const combinedClass = `pixel-card ${variantClass} ${paddingClass} ${
        interactive ? "pixel-card-interactive" : ""
    } ${className}`;

    const shouldAnimate = animate && !prefersReduced;

    if (!shouldAnimate) {
        return (
            <div className={combinedClass} {...props}>
                {children}
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
                duration: 0.25,
                delay: Math.min(staggerIndex * 0.055, 0.24),
                ease: EASE_OUT,
            }}
            whileHover={
                interactive
                    ? {
                          y: -3,
                          transition: { duration: 0.15, ease: EASE_OUT },
                      }
                    : undefined
            }
            className={combinedClass}
            {...props}
        >
            {children}
        </motion.div>
    );
}
