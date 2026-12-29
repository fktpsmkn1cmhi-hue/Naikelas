import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Mengaktifkan smooth scroll Lenis secara global, tersinkronisasi dengan GSAP ScrollTrigger.
 * Otomatis nonaktif jika pengguna mengaktifkan prefers-reduced-motion.
 */
export default function SmoothScrollProvider({ children }) {
    const { pathname } = useLocation();

    useEffect(() => {
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced) {
            return undefined;
        }

        const lenis = new Lenis({
            duration: 1.05,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            touchMultiplier: 1.5,
        });

        lenis.on("scroll", ScrollTrigger.update);

        const onTick = (time) => {
            lenis.raf(time * 1000);
        };

        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(onTick);
            lenis.off("scroll", ScrollTrigger.update);
            lenis.destroy();
        };
    }, []);

    // Scroll ke atas & refresh posisi ScrollTrigger setiap berpindah halaman
    useEffect(() => {
        window.scrollTo(0, 0);
        const timer = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 120);
        return () => clearTimeout(timer);
    }, [pathname]);

    return children;
}
