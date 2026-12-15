import { API_BASE_URL } from "@/lib/constants";
import type { ApiResponse, PublicRead } from "@/lib/types/api";

const MISSING_STATUSES: ReadonlySet<number> = new Set([400, 404, 422]);

export const MISSING = { state: "missing" } as const;

export const FAILED = { state: "failed" } as const;

export const found = <T>(data: T): PublicRead<T> => ({ state: "found", data });

export const foundOrNull = <T>(read: PublicRead<T>): T | null =>
    read.state === "found" ? read.data : null;

export const readPublic = async <T>(path: string): Promise<PublicRead<T>> => {
    try {
        const response = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
        if (MISSING_STATUSES.has(response.status)) return MISSING;
        if (!response.ok) return FAILED;
        return found(((await response.json()) as ApiResponse<T>).data);
    } catch {
        return FAILED;
    }
};
