"use client";

import { useEffect } from "react";
import {
    isBelowFold,
    REVEAL_ROOT_MARGIN,
    REVEAL_SELECTOR,
} from "@/lib/landing/reveal";

export function LandingReveal() {
    useEffect(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let observer: IntersectionObserver | null = null;
        const arm = () => {
            removeEventListener("scroll", arm);
            const pending = [
                ...document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR),
            ].filter(
                (el) =>
                    !el.dataset.reveal &&
                    isBelowFold(el.getBoundingClientRect(), innerHeight),
            );
            if (!pending.length) return;
            observer = new IntersectionObserver(
                (entries) => {
                    for (const entry of entries) {
                        if (!entry.isIntersecting) continue;
                        const el = entry.target as HTMLElement;
                        el.dataset.reveal = "shown";
                        observer?.unobserve(el);
                    }
                },
                { rootMargin: REVEAL_ROOT_MARGIN },
            );
            for (const el of pending) {
                el.dataset.reveal = "armed";
                observer.observe(el);
            }
        };
        addEventListener("scroll", arm, { passive: true });
        return () => {
            removeEventListener("scroll", arm);
            observer?.disconnect();
        };
    }, []);

    return null;
}
