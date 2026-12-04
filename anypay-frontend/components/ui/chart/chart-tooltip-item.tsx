import type { ReactNode } from "react";

interface ChartTooltipItemProps {
    color?: string;
    name?: ReactNode;
    value: ReactNode;
}

function ChartTooltipItem({ color, name, value }: ChartTooltipItemProps) {
    return (
        <div className="flex items-center gap-1.5">
            {color !== undefined && (
                <div
                    className="size-2.5 shrink-0 rounded-[2px]"
                    style={{ backgroundColor: color }}
                />
            )}
            {name !== undefined && (
                <span className="text-muted-foreground">{name}</span>
            )}
            <span className="ml-auto pl-3 font-medium tabular-nums">
                {value}
            </span>
        </div>
    );
}

export { ChartTooltipItem };
export type { ChartTooltipItemProps };
