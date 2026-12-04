"use client";

import {
    BlockStateText,
    useBlockState,
} from "@/components/patterns/block-state";
import { ChangeAmount } from "@/components/patterns/change-amount";
import { formatNumber, formatPercent, formatPoints } from "@/lib/format";
import type { KPIChangeInput } from "@/lib/types/kpi";
import { cn } from "@/lib/utils/cn";
import { getKPIChange } from "./kpi-format";

interface KPIChangeProps extends KPIChangeInput {
    className?: string;
    inline?: boolean;
    comparison: string;
    goodDirection?: "up" | "down";
    variant?: "sentence" | "short";
}

function KPIChange({
    className,
    comparison,
    goodDirection,
    inline = false,
    variant = "sentence",
    ...input
}: KPIChangeProps) {
    const state = useBlockState();
    const change = getKPIChange(input);

    if (state === "loading") {
        return (
            <BlockStateText
                className={cn("text-sm", className)}
                variant={variant === "short" ? "short" : "sentence"}
            />
        );
    }
    if (state || change === undefined) return null;

    const good = goodDirection === "down" ? change < 0 : change > 0;
    const against = comparison.replace(/^(in|on|at|by) /, "");
    const rest = against ? ` vs ${against}` : null;

    const Element = inline ? "span" : "p";
    const amount =
        input.changeType === "points"
            ? formatPoints(Math.abs(change))
            : input.changeType === "count"
              ? formatNumber(Math.abs(change))
              : formatPercent(Math.abs(change) / 100);

    return (
        <Element
            data-slot="kpi-change"
            className={cn(
                "text-muted-foreground text-sm",
                inline && "block",
                className,
            )}
        >
            <ChangeAmount
                change={change}
                className={cn(
                    "font-medium tabular-nums",
                    change !== 0 && (good ? "text-success" : "text-error"),
                )}
            >
                {amount}
            </ChangeAmount>
            {variant === "short" ? (
                <span className="sr-only">{rest}</span>
            ) : (
                rest
            )}
        </Element>
    );
}

export { KPIChange };
export type { KPIChangeProps };
