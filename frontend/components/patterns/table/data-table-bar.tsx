import { cn } from "@/lib/utils/cn";

interface DataTableBarProps {
    className?: string;
    color?: string;
    fillClassName?: string;
    max: number;
    value: number;
}

function DataTableBar({
    className,
    color = "var(--color-chart-2)",
    fillClassName,
    max,
    value,
}: DataTableBarProps) {
    const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
    return (
        <span
            aria-hidden
            className={cn(
                "bg-muted block h-1.5 w-full overflow-hidden rounded-full",
                className,
            )}
        >
            <span
                className={cn("block h-full rounded-full", fillClassName)}
                style={{
                    backgroundColor: fillClassName ? undefined : color,
                    width: `${share * 100}%`,
                }}
            />
        </span>
    );
}

export { DataTableBar };
export type { DataTableBarProps };
