"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils/cn";

export interface LiveNumberProps {
    className?: string;
    duration?: number;
    format?: (value: number) => ReactNode;
    value: number;
}

export function LiveNumber({
    className,
    duration = 600,
    format = (value) => formatNumber(Math.round(value)),
    value,
}: LiveNumberProps) {
    const [shown, setShown] = useState(value);
    const from = useRef(value);

    useEffect(() => {
        const start = from.current;
        if (start === value) return;
        const length = window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? 0
            : duration;
        let frame = 0;
        const began = performance.now();
        const step = (time: number) => {
            const t = length > 0 ? Math.min(1, (time - began) / length) : 1;
            const eased = 1 - (1 - t) ** 3;
            const current = start + (value - start) * eased;
            from.current = current;
            setShown(current);
            if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [duration, value]);

    return (
        <span className={cn("tabular-nums", className)}>{format(shown)}</span>
    );
}
