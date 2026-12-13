import { LOCAL_PREFS_KEY } from "@/lib/settings/constants";
import { DEFAULT_PREFS } from "@/lib/settings/region";
import type { LocalPrefs } from "@/lib/types/settings";

const CHANGE_EVENT = "anypay-settings-prefs";

let cache: { raw: string | null; prefs: LocalPrefs } | null = null;

const readRaw = () => {
    try {
        return localStorage.getItem(LOCAL_PREFS_KEY);
    } catch {
        return null;
    }
};

const parse = (raw: string | null): LocalPrefs => {
    if (!raw) return DEFAULT_PREFS;
    try {
        const stored: unknown = JSON.parse(raw);
        if (typeof stored !== "object" || stored === null) return DEFAULT_PREFS;
        const entries = Object.entries(DEFAULT_PREFS).map(([key, fallback]) => {
            const value = (stored as Record<string, unknown>)[key];
            return [key, typeof value === typeof fallback ? value : fallback];
        });
        return Object.fromEntries(entries) as LocalPrefs;
    } catch {
        return DEFAULT_PREFS;
    }
};

export const readLocalPrefs = (): LocalPrefs => {
    const raw = readRaw();
    if (cache?.raw !== raw) cache = { raw, prefs: parse(raw) };
    return cache.prefs;
};

export const serverLocalPrefs = (): LocalPrefs | null => null;

export const writeLocalPrefs = (prefs: LocalPrefs): boolean => {
    try {
        localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(prefs));
        return true;
    } catch {
        return false;
    } finally {
        dispatchEvent(new Event(CHANGE_EVENT));
    }
};

export const subscribeLocalPrefs = (onChange: () => void) => {
    const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === LOCAL_PREFS_KEY) onChange();
    };
    addEventListener(CHANGE_EVENT, onChange);
    addEventListener("storage", onStorage);
    return () => {
        removeEventListener(CHANGE_EVENT, onChange);
        removeEventListener("storage", onStorage);
    };
};
