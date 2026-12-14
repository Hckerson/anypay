import { PROFILE_DRAFT_KEY } from "@/lib/settings/constants";
import type { ProfileValues } from "@/lib/types/settings";

type StoredDraft = { userId: string; values: ProfileValues };

const isDraftFor = (stored: unknown, userId: string, shape: ProfileValues): stored is StoredDraft => {
    if (typeof stored !== "object" || stored === null) return false;
    const draft = stored as Partial<StoredDraft>;
    if (draft.userId !== userId || typeof draft.values !== "object" || draft.values === null) return false;
    const values = draft.values as Record<string, unknown>;
    return Object.entries(shape).every(([key, fallback]) => typeof values[key] === typeof fallback);
};

export const readProfileDraft = (userId: string, shape: ProfileValues): ProfileValues | null => {
    try {
        const raw = localStorage.getItem(PROFILE_DRAFT_KEY);
        const stored: unknown = raw ? JSON.parse(raw) : null;
        return isDraftFor(stored, userId, shape) ? stored.values : null;
    } catch {
        return null;
    }
};

export const writeProfileDraft = (userId: string, values: ProfileValues) => {
    try {
        localStorage.setItem(PROFILE_DRAFT_KEY, JSON.stringify({ userId, values }));
    } catch {}
};

export const clearProfileDraft = () => {
    try {
        localStorage.removeItem(PROFILE_DRAFT_KEY);
    } catch {}
};
