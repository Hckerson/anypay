"use client";

import {
    themeIconStyle,
    themeIndex,
    themes,
} from "@/components/layout/app-shell/theme-options";
import { THEME_SWITCH_MOTION } from "@/lib/app-shell/constants";
import type { AppTheme } from "@/lib/types/app-shell";
import { useLayoutEffect, useRef } from "react";

export function ThemeSwitch({ value }: { value: AppTheme }) {
    const index = themeIndex(value);
    const thumbRef = useRef<HTMLSpanElement>(null);
    const shown = useRef(index);

    useLayoutEffect(() => {
        const from = shown.current;
        shown.current = index;
        const thumb = thumbRef.current;
        if (from === index || !thumb) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            return;
        thumb.animate(
            {
                transform: [
                    `translateX(${from * 100}%)`,
                    `translateX(${index * 100}%)`,
                ],
            },
            THEME_SWITCH_MOTION,
        );
        Array.from(thumb.children).forEach((icon, position) => {
            const start = themeIconStyle(from, position);
            const end = themeIconStyle(index, position);
            icon.animate(
                {
                    opacity: [start.opacity, end.opacity],
                    rotate: [start.rotate, end.rotate],
                    scale: [start.scale, end.scale],
                },
                THEME_SWITCH_MOTION,
            );
        });
    }, [index]);

    return (
        <span
            aria-hidden
            className="bg-muted relative ml-auto grid grid-cols-3 rounded-md p-0.5"
        >
            {themes.map((theme) => (
                <span
                    key={theme.value}
                    data-app-theme={theme.value}
                    className="text-muted-foreground flex h-6 w-7 items-center justify-center"
                >
                    <theme.icon className="size-3.5" />
                </span>
            ))}
            <span
                ref={thumbRef}
                data-app-theme={value}
                className="bg-background text-foreground dark:ring-input absolute inset-y-0.5 left-0.5 w-7 rounded-sm shadow-sm dark:ring-1"
                style={{ transform: `translateX(${index * 100}%)` }}
            >
                {themes.map((theme, position) => (
                    <span
                        key={theme.value}
                        className="absolute inset-0 flex items-center justify-center"
                        style={themeIconStyle(index, position)}
                    >
                        <theme.icon className="size-3.5" />
                    </span>
                ))}
            </span>
        </span>
    );
}
