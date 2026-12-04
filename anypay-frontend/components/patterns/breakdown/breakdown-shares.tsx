"use client";

import { AnimatedNumber } from "@/components/patterns/animated-number";
import { formatPercent } from "@/lib/format";
import type { BreakdownSegment } from "@/lib/types/breakdown";
import { cn } from "@/lib/utils/cn";
import { BREAKDOWN_GROW, shareOf } from "./breakdown-math";

interface BreakdownSharesProps {
    fade: (index: number) => string | false;
    revealed: boolean;
    segments: BreakdownSegment[];
    total: number;
}

function BreakdownShares({
    fade,
    revealed,
    segments,
    total,
}: BreakdownSharesProps) {
    return (
        <div aria-hidden className="mt-2 flex h-4 gap-0.5">
            {segments.map((segment, index) => {
                const share = shareOf(segment, total);
                return (
                    <span
                        key={segment.label}
                        className={cn(
                            "text-muted-foreground flex h-4 flex-wrap overflow-hidden text-xs tabular-nums",
                            BREAKDOWN_GROW,
                            fade(index),
                        )}
                        style={{ flexGrow: revealed ? share : 0 }}
                    >
                        <span className="h-4" />
                        <AnimatedNumber
                            className="whitespace-nowrap"
                            duration={1000}
                            formatter={(value) =>
                                formatPercent(value, {
                                    maximumFractionDigits: 0,
                                })
                            }
                            value={share}
                        />
                    </span>
                );
            })}
        </div>
    );
}

export { BreakdownShares };
export type { BreakdownSharesProps };
