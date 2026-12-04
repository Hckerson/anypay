"use client";

import type { VariantProps } from "class-variance-authority";
import { AnimatedNumber } from "@/components/patterns/animated-number";
import {
    defaultTrendFormatter,
    getTrendDirection,
} from "@/components/patterns/trend/trend-direction";
import { TrendIcon } from "@/components/patterns/trend/trend-icon";
import { trendVariants } from "@/components/patterns/trend/trend-variants";
import { cn } from "@/lib/utils/cn";

interface TrendProps extends Omit<
    VariantProps<typeof trendVariants>,
    "direction"
> {
    animated?: boolean;
    className?: string;
    formatter?: (value: number) => string;
    goodDirection?: "up" | "down";
    trend: number;
    trendIcon?: "arrow" | "trend";
}

function Trend({
    animated = false,
    className,
    formatter = defaultTrendFormatter,
    goodDirection = "up",
    trend,
    trendIcon = "trend",
    variant = "default",
}: TrendProps) {
    const direction = getTrendDirection(trend);
    const tone =
        goodDirection === "down" && direction !== "neutral"
            ? direction === "up"
                ? "down"
                : "up"
            : direction;

    const displayValue = animated ? (
        <AnimatedNumber value={trend} formatter={formatter} />
    ) : (
        formatter(trend)
    );

    if (variant === "icon-only") {
        return (
            <TrendIcon
                className={cn(
                    trendVariants({ variant, direction: tone }),
                    className,
                )}
                direction={direction}
                kind={trendIcon}
            />
        );
    }

    if (variant === "badge") {
        return (
            <div
                className={cn(
                    trendVariants({ variant, direction: tone }),
                    className,
                )}
            >
                <TrendIcon
                    className="size-3.5"
                    direction={direction}
                    kind={trendIcon}
                />
                {displayValue}
            </div>
        );
    }

    return (
        <div
            className={cn(
                trendVariants({ variant, direction: tone }),
                className,
            )}
        >
            <TrendIcon
                className="h-4 w-4"
                direction={direction}
                kind={trendIcon}
            />
            {displayValue}
        </div>
    );
}

export { Trend };
export type { TrendProps };
