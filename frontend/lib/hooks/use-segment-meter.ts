import { type MeterTone, SEGMENT_METER_DEFAULTS, type SegmentMeterState, type UseSegmentMeterOptions } from "@/lib/ui/segment-meter";

export function useSegmentMeter({
    value,
    max = SEGMENT_METER_DEFAULTS.max,
    segments = SEGMENT_METER_DEFAULTS.segments,
    warnAt = SEGMENT_METER_DEFAULTS.warnAt,
    overAt = SEGMENT_METER_DEFAULTS.overAt,
}: UseSegmentMeterOptions): SegmentMeterState {
    const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
    const filled = Math.round(ratio * segments);
    const rank = (share: number): MeterTone => (share > overAt ? "over" : share > warnAt ? "warn" : "good");
    const tones = Array.from({ length: segments }, (_, i) => rank((i + 1) / segments));
    return { ratio, filled, tone: rank(ratio), tones };
}
