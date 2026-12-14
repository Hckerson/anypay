import { RECENT_ADDRESS_KEY, RECENT_ADDRESS_MAX } from "@/lib/preview/constants";

const CHANGE_EVENT = "anypay-preview-recent";

const EMPTY: readonly string[] = [];

let cache: { raw: string | null; list: readonly string[] } | null = null;

const readRaw = (): string | null => {
    try {
        return localStorage.getItem(RECENT_ADDRESS_KEY);
    } catch {
        return null;
    }
};

const parse = (raw: string | null): readonly string[] => {
    if (!raw) return EMPTY;
    try {
        const stored: unknown = JSON.parse(raw);
        return Array.isArray(stored) ? stored.filter((v): v is string => typeof v === "string").slice(0, RECENT_ADDRESS_MAX) : EMPTY;
    } catch {
        return EMPTY;
    }
};

export const readRecent = (): readonly string[] => {
    const raw = readRaw();
    if (cache?.raw !== raw) cache = { raw, list: parse(raw) };
    return cache.list;
};

export const readRecentOnServer = (): readonly string[] => EMPTY;

export const rememberAddress = (address: string): void => {
    const next = [address, ...readRecent().filter((a) => a !== address)].slice(0, RECENT_ADDRESS_MAX);
    try {
        localStorage.setItem(RECENT_ADDRESS_KEY, JSON.stringify(next));
    } catch {
        return;
    } finally {
        dispatchEvent(new Event(CHANGE_EVENT));
    }
};

export const subscribeRecent = (notify: () => void) => {
    addEventListener(CHANGE_EVENT, notify);
    addEventListener("storage", notify);
    return () => {
        removeEventListener(CHANGE_EVENT, notify);
        removeEventListener("storage", notify);
    };
};
