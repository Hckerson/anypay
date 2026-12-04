"use client";

import { AnimatedNumber } from "@/components/patterns/animated-number";
import {
    BlockStateText,
    SkeletonText,
    useBlockState,
} from "@/components/patterns/block-state";
import type { KPIFormat, KPIFormatter } from "@/lib/types/kpi";
import { cn } from "@/lib/utils/cn";
import { getKPIFormatter } from "./kpi-format";

interface KPIValueProps {
    animated?: boolean;
    className?: string;
    format?: KPIFormat | KPIFormatter;
    from?: number;
    value?: number;
}

function KPIValue({
    animated = false,
    className,
    format,
    from,
    value,
}: KPIValueProps) {
    const state =
        useBlockState() ?? (value === undefined ? "empty" : undefined);
    const formatter = getKPIFormatter(format);

    return (
        <div
            data-slot="kpi-value"
            className={cn(
                "text-4xl font-light tracking-tight tabular-nums",
                className,
            )}
        >
            {state === "loading" ? (
                <SkeletonText className="w-[4.5em]" />
            ) : state || value === undefined ? (
                <BlockStateText state={state} variant="short" />
            ) : animated ? (
                <>
                    <span aria-hidden>
                        <AnimatedNumber
                            value={value}
                            from={from}
                            formatter={formatter}
                        />
                    </span>
                    <span className="sr-only">{formatter(value)}</span>
                </>
            ) : (
                formatter(value)
            )}
        </div>
    );
}

export { KPIValue };
export type { KPIValueProps };
