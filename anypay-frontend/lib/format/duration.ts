import { pad } from "@/lib/format/intl";

export interface DurationOptions {
    smallest?: "millisecond" | "minute";
    style?: "exact" | "rough";
}

function roughDuration(ms: number) {
    const units: [number, string, string][] = [
        [86_400_000, "day", "days"],
        [3_600_000, "h", "h"],
        [60_000, "min", "min"],
        [1000, "s", "s"],
    ];
    const [size, one, many] =
        units.find(([size]) => ms >= size) ?? units[units.length - 1];
    const amount = ms / size;
    const value =
        amount < 10 ? Math.floor(amount * 10) / 10 : Math.floor(amount);
    return `${value}\u00a0${value === 1 ? one : many}`;
}

export function formatDuration(
    ms: number,
    { smallest = "millisecond", style = "exact" }: DurationOptions = {},
) {
    if (style === "rough") return roughDuration(ms);
    const unit = (value: number, name: string) => `${value}\u00a0${name}`;
    if (smallest === "minute" && ms < 60_000) return unit(0, "min");
    if (ms < 1000) return unit(Math.floor(ms), "ms");
    if (ms < 10_000) return unit(Math.floor(ms / 100) / 10, "s");
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return unit(seconds, "s");
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
        const rest = smallest === "minute" ? 0 : seconds % 60;
        return rest
            ? `${unit(minutes, "min")} ${unit(rest, "s")}`
            : unit(minutes, "min");
    }
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${unit(hours, "h")} ${unit(rest, "min")}` : unit(hours, "h");
}

export function formatTimer(ms: number) {
    const seconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(seconds / 3600);
    return `${hours}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
}

export function formatCountdown(ms: number) {
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const rest = pad(seconds % 60);
    return hours > 0
        ? `${hours}:${pad(minutes)}:${rest}`
        : `${minutes}:${rest}`;
}
