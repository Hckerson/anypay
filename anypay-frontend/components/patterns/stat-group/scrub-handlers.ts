import type { KeyboardEvent } from "react";

const STEPS: Record<string, (current: number, last: number) => number> = {
    ArrowLeft: (current) => current - 1,
    ArrowRight: (current) => current + 1,
    End: (_, last) => last,
    Home: () => 0,
};

export function scrubHandlers(
    shown: number,
    last: number,
    onActiveChange: (index: number | null) => void,
) {
    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape") return onActiveChange(null);
        const step = STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        onActiveChange(Math.min(last, Math.max(0, step(shown, last))));
    };
    const track = (index: unknown) => {
        const next = Number(index);
        if (index !== null && Number.isFinite(next)) onActiveChange(next);
    };
    return { onKeyDown, track };
}
