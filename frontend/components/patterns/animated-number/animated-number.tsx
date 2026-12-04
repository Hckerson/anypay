"use client";

import { formatNumber } from "@/lib/format";
import { useAnimatedNumber } from "@/lib/hooks/use-animated-number";
import type { ReactNode, RefObject } from "react";

export interface AnimatedNumberProps {
    value: number;
    duration?: number;
    easing?: "linear" | "easeOut" | "easeIn" | "easeInOut" | "spring";
    from?: number;
    delay?: number;
    formatter?: (value: number) => ReactNode;
    className?: string;
}

export function AnimatedNumber({
    className,
    delay = 0,
    duration = 1000,
    easing = "easeOut",
    formatter,
    from = 0,
    value: targetValue,
}: AnimatedNumberProps) {
    const { ref, value } = useAnimatedNumber(targetValue, {
        delay,
        duration,
        easing,
        from,
    });

    const displayValue = formatter
        ? formatter(value)
        : formatNumber(value, { maximumFractionDigits: 3 });

    return (
        <span ref={ref as RefObject<HTMLSpanElement>} className={className}>
            {displayValue}
        </span>
    );
}
