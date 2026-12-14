import {
    API_BASE_URL,
    AUTH_ROUTE_PREFIX,
    LOGIN_ROUTE,
    REQUEST_FAILED,
    RETRY_AFTER_HEADER,
} from "@/lib/constants";
import { recordServerTime } from "@/lib/server-clock";
import type { ApiResponse, Endpoint } from "@/lib/types/api";

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

type RequestOptions = Omit<RequestInit, "method" | "body">;

export class HttpError extends Error {
    constructor(
        readonly status: number,
        readonly body: unknown,
        readonly retryAfter: number | null = null,
    ) {
        super(REQUEST_FAILED);
    }
}

const JSON_HEADERS = { "Content-Type": "application/json" };

const MS_PER_SECOND = 1000;

export const parseRetryAfter = (
    header: string | null,
    now: number = Date.now(),
): number | null => {
    if (!header?.trim()) return null;
    const seconds = Number(header);
    if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds));
    const at = Date.parse(header);
    if (Number.isNaN(at)) return null;
    return Math.max(0, Math.ceil((at - now) / MS_PER_SECOND));
};

const timestampOf = (data: unknown): unknown =>
    typeof data === "object" && data !== null && "timestamp" in data
        ? data.timestamp
        : undefined;

const leaveOnUnauthorized =(status: number) => {
    if (status !== 401 || typeof window === "undefined") return;
    if (!window.location.pathname.startsWith(AUTH_ROUTE_PREFIX)) {
        window.location.href = LOGIN_ROUTE;
    }
};

const send = async <T>(
    url: string,
    method: Method,
    body?: unknown,
    options: RequestOptions = {},
    guarded = false,
): Promise<T> => {
    const sentAt = Date.now();
    const response = await fetch(url, {
        ...options,
        method,
        headers: { ...JSON_HEADERS, ...options.headers },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const receivedAt = Date.now();
    const data: unknown = await response.json().catch(() => null);
    if (guarded) recordServerTime(timestampOf(data), sentAt, receivedAt);

    if (!response.ok) {
        if (guarded) leaveOnUnauthorized(response.status);
        throw new HttpError(
            response.status,
            data,
            parseRetryAfter(response.headers.get(RETRY_AFTER_HEADER)),
        );
    }

    return data as T;
};

export const apiClient = {
    request: <T>(
        url: string,
        method: Method = "GET",
        body?: unknown,
        options?: RequestOptions,
    ) =>
        send<ApiResponse<T>>(
            `${API_BASE_URL}${url}`,
            method,
            body,
            options,
            true,
        ),
};

export const local = {
    get: <T>(url: string) => send<T>(url, "GET"),
    post: <T>(url: string, body: unknown) => send<T>(url, "POST", body),
    delete: <T>(url: string) => send<T>(url, "DELETE"),
};

export const query = {
    get: <T = unknown>(url: Endpoint<T>, options?: RequestOptions) =>
        apiClient.request<T>(url, "GET", undefined, options),
    post: <T = unknown>(
        url: Endpoint<T>,
        body: unknown,
        options?: RequestOptions,
    ) => apiClient.request<T>(url, "POST", body, options),
    patch: <T = unknown>(
        url: Endpoint<T>,
        body: unknown,
        options?: RequestOptions,
    ) => apiClient.request<T>(url, "PATCH", body, options),
    put: <T = unknown>(
        url: Endpoint<T>,
        body: unknown,
        options?: RequestOptions,
    ) => apiClient.request<T>(url, "PUT", body, options),
    delete: <T = unknown>(url: Endpoint<T>, options?: RequestOptions) =>
        apiClient.request<T>(url, "DELETE", undefined, options),
};
