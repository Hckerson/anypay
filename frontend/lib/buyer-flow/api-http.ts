const API_BASE_URL = (process.env.NEXT_PUBLIC_BUYER_API_URL ?? "http://localhost:8080/api").replace(/\/+$/, "");

export const BUYER_API_ROUTES = {
    fx: "/fx",
    invoices: "/invoices",
    invoice: (id: string) => `/pay/${encodeURIComponent(id)}`,
    walletTokens: (id: string) => `/pay/${encodeURIComponent(id)}/tokens`,
    quote: (id: string) => `/pay/${encodeURIComponent(id)}/quotes`,
    payment: (id: string) => `/pay/${encodeURIComponent(id)}/payments`,
    paymentStatus: (id: string) => `/pay/${encodeURIComponent(id)}/status`,
    walletPreview: (address: string) => `/wallets/${encodeURIComponent(address)}/preview`,
    receipt: (id: string) => `/receipts/${encodeURIComponent(id)}`,
} as const;

export class BuyerApiError extends Error {
    constructor(
        message: string,
        readonly status?: number,
        readonly code?: string,
    ) {
        super(message);
        this.name = "BuyerApiError";
    }
}

export function isBuyerSimulationMode(): boolean {
    const configuredMode = process.env.NEXT_PUBLIC_BUYER_API_MODE;
    if (configuredMode === "simulation") return true;
    if (configuredMode === "api") return false;
    return process.env.NODE_ENV !== "production";
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unwrap<T>(value: unknown): T {
    if (isRecord(value) && "data" in value) return value.data as T;
    return value as T;
}

export async function request<T>(
    path: string,
    options: {
        method?: "GET" | "POST";
        body?: unknown;
        headers?: HeadersInit;
    } = {},
): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method: options.method ?? "GET",
            headers: {
                Accept: "application/json",
                ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
                ...options.headers,
            },
            body: options.body === undefined ? undefined : JSON.stringify(options.body),
            cache: "no-store",
        });
    } catch (error) {
        throw new BuyerApiError(`Could not reach the AnyPay API at ${API_BASE_URL}.`, undefined, error instanceof Error ? error.name : "NETWORK_ERROR");
    }

    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        const message = isRecord(payload) && typeof payload.message === "string" ? payload.message : `The AnyPay API returned HTTP ${response.status}.`;
        const code = isRecord(payload) && typeof payload.code === "string" ? payload.code : undefined;
        throw new BuyerApiError(message, response.status, code);
    }
    return unwrap<T>(payload);
}
