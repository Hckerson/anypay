import { formatRelativeTime } from "@/lib/format";

export function createRandom(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
    };
}

export function pushWindow<T>(values: T[], value: T, size: number) {
    const next = [...values, value];
    return next.length > size ? next.slice(next.length - size) : next;
}

export function formatAgo(date: Date, now: Date) {
    const seconds = Math.max(
        0,
        Math.round((now.getTime() - date.getTime()) / 1000),
    );
    if (seconds < 5) return "now";
    if (seconds < 60) return `${seconds}s ago`;
    return formatRelativeTime(date, now, { style: "narrow" });
}
