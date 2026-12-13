import { MOTION_DURATION, MOTION_EASE, MOTION_SPRING } from "@/lib/constants";

export type TagTone = "neutral" | "primary" | "info" | "highlight" | "warning" | "success" | "error";

export type TagKind = "idle" | "busy" | "done" | "failed";

export type TagState = {
    label: string;
    tone?: TagTone;
    kind?: TagKind;
};

export type UseStatusTagOptions<K extends string> = {
    state: K;
    states: Record<K, TagState>;
    announceAfter?: number;
};

export type StatusTagState<K extends string> = {
    current: TagState;
    key: K;
    labels: string[];
    settled: string;
};

export const STATUS_TAG_ANNOUNCE_MS = 400;

export const STATUS_TAG_TINT: Record<TagTone, string> = {
    neutral: "bg-text/7 text-text-secondary dark:bg-text/10",
    primary: "bg-primary/11 text-primary dark:bg-primary/18",
    info: "bg-info/11 text-info dark:bg-info/18",
    highlight: "bg-highlight/13 text-highlight-dark dark:bg-highlight/16",
    warning: "bg-warning/15 text-warning dark:bg-warning/16",
    success: "bg-success/13 text-success dark:bg-success/16",
    error: "bg-error/12 text-error dark:bg-error/16",
};

export const STATUS_TAG_MOTION = {
    swap: MOTION_SPRING,
    draw: { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out },
    leave: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.in },
    pop: { duration: MOTION_DURATION.slow, ease: MOTION_EASE.out },
    sheen: { duration: 1.15, ease: "linear", repeat: Infinity, repeatDelay: 0.25 },
    instant: { duration: 0 },
} as const;
