import { MOTION_SPRING } from "@/lib/constants";

export type MeterTone = "good" | "warn" | "over";

export type UseSegmentMeterOptions = {
    value: number;
    max?: number;
    segments?: number;
    warnAt?: number;
    overAt?: number;
};

export type SegmentMeterState = {
    ratio: number;
    filled: number;
    tone: MeterTone;
    tones: MeterTone[];
};

export const SEGMENT_METER_DEFAULTS = {
    max: 100,
    segments: 28,
    warnAt: 0.7,
    overAt: 0.9,
} as const;

export const SEGMENT_METER_STAGGER_MS = 16;

export const SEGMENT_METER_COUNT = {
    visualDuration: MOTION_SPRING.visualDuration,
    bounce: MOTION_SPRING.bounce,
} as const;

export const SEGMENT_METER_FILL: Record<MeterTone, string> = {
    good: "bg-success-fill",
    warn: "bg-warning-fill",
    over: "bg-error-fill",
};

export const SEGMENT_METER_INK: Record<MeterTone, string> = {
    good: "text-success",
    warn: "text-warning",
    over: "text-error",
};

export const formatMeterValue = (value: number) => value.toLocaleString("en-US");
