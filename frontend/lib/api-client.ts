import {
    API_BASE_URL,
    AUTH_ROUTE_PREFIX,
    LOGIN_ROUTE,
    REQUEST_FAILED,
} from "@/lib/constants";
import type { ApiResponse, Endpoint } from "@/lib/types/api";

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

type RequestOptions = Omit<RequestInit, "method" | "body">;

export class HttpError extends Error {
    constructor(
        readonly status: number,
        readonly body: unknown,
    ) {
        super(REQUEST_FAILED);
    }
}

const JSON_HEADERS = { "Content-Type": "application/json" };

const leaveOnUnauthorized = (status: number) => {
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
    const response = await fetch(url, {
        ...options,
        method,
        headers: { ...JSON_HEADERS, ...options.headers },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        if (guarded) leaveOnUnauthorized(response.status);
        throw new HttpError(response.status, data);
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
