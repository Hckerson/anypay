import { chartHatchFill } from "@/components/ui/chart";
import type { ChartPanelKeyShape } from "@/lib/types/chart";
import { cn } from "@/lib/utils/cn";

interface ChartPanelKeyProps {
    className?: string;
    color: string;
    shape?: ChartPanelKeyShape;
}

function ChartPanelKey({
    className,
    color,
    shape = "rect",
}: ChartPanelKeyProps) {
    return (
        <span
            aria-hidden
            className={cn(
                "inline-block shrink-0",
                shape === "dashed"
                    ? "h-0.5 w-4"
                    : shape === "line"
                      ? "h-0.5 w-3 rounded-full"
                      : shape === "outline"
                        ? "size-2.5 rounded-[3px] border border-dashed"
                        : "size-2.5 rounded-[3px]",
                className,
            )}
            style={
                shape === "dashed"
                    ? {
                          backgroundImage: `repeating-linear-gradient(to right, ${color} 0 3px, transparent 3px 5px)`,
                      }
                    : shape === "outline"
                      ? { borderColor: color }
                      : shape === "hatched"
                        ? { backgroundImage: chartHatchFill(color) }
                        : { backgroundColor: color }
            }
        />
    );
}

export { ChartPanelKey };
export type { ChartPanelKeyProps };
