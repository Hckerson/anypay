const MS_PER_SECOND = 1000;

export type Deadline = string | number | null | undefined;

export const deadlineMs = (deadline: Deadline): number | null => {
    if (deadline === null || deadline === undefined) return null;
    const at = typeof deadline === "number" ? deadline : Date.parse(deadline);
    return Number.isNaN(at) ? null : at;
};

export const secondsLeft = (deadline: Deadline, now: number): number | null => {
    const at = deadlineMs(deadline);
    if (at === null) return null;
    return Math.max(0, Math.ceil((at - now) / MS_PER_SECOND));
};

const SECONDS_PER_MINUTE = 60;

export const clockOf = (seconds: number): string =>
    `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${String(
        seconds % SECONDS_PER_MINUTE,
    ).padStart(2, "0")}`;

export const retryDeadline = (
    retryAfter: number | null | undefined,
    now: number,
): number | null =>
    retryAfter === null || retryAfter === undefined
        ? null
        : now + retryAfter * MS_PER_SECOND;
