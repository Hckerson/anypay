import type { HistoryRange } from "@/lib/contract/schemas";

const ROOT = "preview";

export const previewKeys = {
    history: (mint: string, range: HistoryRange) => [ROOT, "history", mint, range] as const,
    activity: (address: string) => [ROOT, "activity", address] as const,
};

export const historyKey = (mint: string, range: HistoryRange) => `${mint}:${range}` as const;

export const orSeed = async <T>(read: () => Promise<T>, seed: T | null | undefined): Promise<T> => {
    try {
        return await read();
    } catch (error) {
        if (seed) return seed;
        throw error;
    }
};
