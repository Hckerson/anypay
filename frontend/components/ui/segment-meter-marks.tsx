import { SEGMENT_METER_INK } from "@/lib/ui/segment-meter";
import { cn } from "@/lib/utils/cn";

type SegmentMeterMarksProps = {
    ratio: number;
    warnAt: number;
    overAt: number;
};

export function SegmentMeterMarks({ ratio, warnAt, overAt }: SegmentMeterMarksProps) {
    const marks = [
        { at: warnAt, tone: "warn" as const },
        { at: overAt, tone: "over" as const },
    ];
    return (
        <div aria-hidden className="relative mt-1.5 h-4 text-micro font-normal tracking-normal tabular-nums">
            {marks.map((mark) => (
                <span
                    key={mark.tone}
                    className={cn(
                        "absolute top-0 flex -translate-x-1/2 flex-col items-center gap-0.5 transition-opacity duration-(--durations-normal) ease-(--timing-functions-out)",
                        ratio >= mark.at ? cn("opacity-100", SEGMENT_METER_INK[mark.tone]) : "text-text-muted",
                    )}
                    style={{ left: `${mark.at * 100}%` }}
                >
                    <span className="block h-0.75 w-px bg-current" />
                    {Math.round(mark.at * 100)}%
                </span>
            ))}
        </div>
    );
}
