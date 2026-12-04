import { projectedFill } from "@/components/patterns/usage-meter/usage-math";
import type { UsageKeyShape } from "@/lib/types/usage-meter";
import { cn } from "@/lib/utils/cn";

export interface UsageKeyProps {
    className?: string;
    color?: string;
    shape: UsageKeyShape;
}

export function UsageKey({
    className,
    color = "var(--color-chart-2)",
    shape,
}: UsageKeyProps) {
    if (shape === "limit") {
        return (
            <span
                aria-hidden
                className={cn(
                    "bg-foreground inline-block h-3 w-0.5 shrink-0 rounded-full",
                    className,
                )}
            />
        );
    }
    return (
        <span
            aria-hidden
            className={cn(
                "inline-block size-2.5 shrink-0 rounded-[3px]",
                className,
            )}
            style={{
                background:
                    shape === "projected" ? projectedFill(color) : color,
            }}
        />
    );
}
