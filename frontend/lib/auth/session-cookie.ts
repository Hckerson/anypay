import "server-only";
import { cookies } from "next/headers";
import { backendFetch } from "@/lib/api-server";
import { RETRY_AFTER_HEADER, SESSION_COOKIE } from "@/lib/constants";
import { SESSION_COOKIE_OPTIONS } from "@/lib/utils/session";

export const THROTTLED_STATUS = 429;

export const CONFLICT_STATUS = 409;

export const postAuth = async (
    path: string,
    body: unknown,
): Promise<Response | null> =>
    await backendFetch(path, {
        method: "POST",
        body: JSON.stringify(body),
    }).catch(() => null);

export const retryAfterSeconds = (upstream: Response): number | undefined => {
    const seconds = Number(upstream.headers.get(RETRY_AFTER_HEADER));
    return Number.isFinite(seconds) && seconds > 0
        ? Math.ceil(seconds)
        : undefined;
};

export const saveSession = async (token: string, remember = true) => {
    const { maxAge, ...browserSession } = SESSION_COOKIE_OPTIONS;
    (await cookies()).set(
        SESSION_COOKIE,
        token,
        remember ? { ...browserSession, maxAge } : browserSession,
    );
};
