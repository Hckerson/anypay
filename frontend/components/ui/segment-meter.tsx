"use client";

import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { useEffect, useState } from "react";
import { SegmentMeterFigure } from "@/components/ui/segment-meter-figure";
import { SegmentMeterMarks } from "@/components/ui/segment-meter-marks";
import { useSegmentMeter } from "@/lib/hooks/use-segment-meter";
import { meterValueText } from "@/lib/ui/constants";
import {
    SEGMENT_METER_DEFAULTS,
    SEGMENT_METER_FILL,
    SEGMENT_METER_INK,
    SEGMENT_METER_STAGGER_MS,
    formatMeterValue,
    type UseSegmentMeterOptions,
} from "@/lib/ui/segment-meter";
import { cn } from "@/lib/utils/cn";

type SegmentMeterProps = UseSegmentMeterOptions & {
    label: string;
    unit?: string;
    format?: (value: number) => string;
    className?: string;
};

export function SegmentMeter({
    value,
    max = SEGMENT_METER_DEFAULTS.max,
    segments = SEGMENT_METER_DEFAULTS.segments,
    warnAt = SEGMENT_METER_DEFAULTS.warnAt,
    overAt = SEGMENT_METER_DEFAULTS.overAt,
    label,
    unit,
    format = formatMeterValue,
    className,
}: SegmentMeterProps) {
    const reduced = usePrefersReducedMotion();
    const { filled, tone, tones, ratio } = useSegmentMeter({ value, max, segments, warnAt, overAt });
    const [mounted, setMounted] = useState(false);
    const shown = mounted ? filled : 0;
    const [trail, setTrail] = useState({ shown, from: 0 });
    if (trail.shown !== shown) setTrail({ shown, from: trail.shown });
    const from = trail.from;

    useEffect(() => {
        const frame = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <div className={cn("w-full", className)}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="text-label text-text">{label}</span>
                <span className="text-sm tabular-nums text-text-muted">
                    <span className={cn("font-medium transition-colors duration-(--durations-normal) ease-(--timing-functions-out)", SEGMENT_METER_INK[tone])}>
                        <SegmentMeterFigure value={value} format={format} still={reduced} />
                    </span>
                    {" / "}
                    {format(max)}
                    {unit ? ` ${unit}` : ""}
                </span>
            </div>
            <div
                role="meter"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={value}
                aria-valuetext={meterValueText(format(value), format(max), unit, Math.round(ratio * 100))}
                className="grid h-4.5 gap-0.75"
                style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
            >
                {tones.map((segmentTone, i) => {
                    const on = i < shown;
                    const distance = on ? i - from : from - 1 - i;
                    const delay = reduced ? 0 : Math.max(0, distance) * SEGMENT_METER_STAGGER_MS;
                    return (
                        <span key={i} aria-hidden className="relative overflow-hidden rounded-xs bg-wash-active">
                            <span
                                className={cn(
                                    "absolute inset-0 origin-bottom rounded-xs transition-[transform,opacity] duration-(--durations-normal) ease-(--timing-functions-back-out)",
                                    SEGMENT_METER_FILL[segmentTone],
                                )}
                                style={{
                                    transform: on ? "scaleY(1)" : "scaleY(0.2)",
                                    opacity: on ? 1 : 0,
                                    transitionDelay: `${delay}ms`,
                                }}
                            />
                        </span>
                    );
                })}
            </div>
            <SegmentMeterMarks ratio={ratio} warnAt={warnAt} overAt={overAt} />
        </div>
    );
}
