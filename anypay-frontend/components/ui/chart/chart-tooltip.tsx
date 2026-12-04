import type { ReactNode } from "react";

function ChartTooltipFrame({ children }: { children: ReactNode }) {
    return (
        <div className="bg-popover text-popover-foreground ring-foreground/10 grid min-w-32 items-start gap-1.5 rounded-md px-2.5 py-1.5 text-xs shadow-md ring-1">
            {children}
        </div>
    );
}

function ChartTooltipNote({ children }: { children: ReactNode }) {
    return <div className="border-t pt-1.5">{children}</div>;
}

export { ChartTooltipFrame, ChartTooltipNote };
