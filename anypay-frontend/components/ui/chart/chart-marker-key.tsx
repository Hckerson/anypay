import type { ChartMarker } from "@/lib/types/chart";
import { cn } from "@/lib/utils/cn";

function ChartMarkerKey({
    className,
    markers,
}: {
    className?: string;
    markers: ChartMarker[];
}) {
    return (
        <ol
            aria-hidden
            data-slot="chart-marker-key"
            className={cn(
                "flex flex-wrap gap-x-4 gap-y-1.5 text-xs",
                className,
            )}
        >
            {markers.map((marker, index) => (
                <li
                    key={`${marker.x}-${marker.label}`}
                    className="flex min-w-0 items-center gap-1.5"
                >
                    <span className="bg-foreground text-background grid size-4 shrink-0 place-items-center rounded-full font-semibold tabular-nums">
                        {index + 1}
                    </span>
                    <span className="truncate">{marker.label}</span>
                </li>
            ))}
        </ol>
    );
}

export { ChartMarkerKey };
