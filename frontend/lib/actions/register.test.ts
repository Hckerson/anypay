import { afterEach, describe, expect, it, vi } from "vitest";
import {
    CONSENT_REQUIRED,
    FULL_NAME_REQUIRED,
    PASSWORD_RULES,
    REGISTER_COPY,
    SIGN_IN_COPY,
} from "@/lib/auth/constants";
import { PASSWORD_MAX_LENGTH, SESSION_UNAVAILABLE } from "@/lib/constants";
import { SETTINGS_ROUTE } from "@/lib/dashboard/constants";
import { register } from "./register";

const set = vi.fn();

vi.mock("next/headers", () => ({
    cookies: () => Promise.resolve({ get: () => undefined, set }),
}));

vi.mock("next/navigation", () => ({
    redirect: vi.fn((to: string) => {
        throw new Error(`redirect:${to}`);
    }),
}));

const INITIAL = {
    values: { fullName: "", email: "", phoneNumber: "" },
    message: "",
    outcome: null,
    errors: {},
};

const ADA = {
    fullName: "Ada Lovelace",
    email: "ada@example.com",
    password: "analytical1",
    phoneNumber: "",
    terms: "on",
};

const form = (fields: Record<string, string>) => {
    const data = new FormData();
    Object.entries(fields).forEach(([key, value]) => data.set(key, value));
    return data;
};

const respondWith = (status: number, payload: unknown, headers = {}) =>
    vi
        .fn()
        .mockImplementation(() =>
            Promise.resolve(
                new Response(JSON.stringify(payload), { status, headers }),
            ),
        );

const SESSION = {
    success: true,
    statusCode: 201,
    message: "ok",
    data: {
        accessToken: "token",
        user: { id: "u", email: ADA.email, walletAddress: null, name: ADA.fullName, role: "USER" },
    },
};

afterEach(() => {
    vi.unstubAllGlobals();
    set.mockClear();
});

describe("register", () => {
    it("names each invalid field and keeps what was typed", async () => {
        vi.stubGlobal("fetch", respondWith(201, SESSION));

        const state = await register(
            INITIAL,
            form({ ...ADA, fullName: " ", password: "short" }),
        );

        expect(state.errors).toEqual({
            fullName: FULL_NAME_REQUIRED,
            password: PASSWORD_RULES.minimum,
        });
        expect(state.values.email).toBe(ADA.email);
        expect(fetch).not.toHaveBeenCalled();
    });

    it("refuses a password longer than the backend accepts", async () => {
        vi.stubGlobal("fetch", respondWith(201, SESSION));

        const state = await register(
            INITIAL,
            form({ ...ADA, password: `1${"x".repeat(PASSWORD_MAX_LENGTH)}` }),
        );

        expect(state.errors.password).toBe(PASSWORD_RULES.maximum);
    });

    it("asks for a number or symbol, as the password guide shows", async () => {
        vi.stubGlobal("fetch", respondWith(201, SESSION));

        const state = await register(INITIAL, form({ ...ADA, password: "analytical" }));

        expect(state.errors.password).toBe(PASSWORD_RULES.numberOrSymbol);
        expect(fetch).not.toHaveBeenCalled();
    });

    it("asks for consent to the Terms and Privacy Policy without sending it", async () => {
        vi.stubGlobal("fetch", respondWith(201, SESSION));
        const unticked = form(ADA);
        unticked.delete("terms");

        const state = await register(INITIAL, unticked);

        expect(state.errors).toEqual({ terms: CONSENT_REQUIRED });
        expect(fetch).not.toHaveBeenCalled();
    });

    it("offers sign-in when the email already has an account", async () => {
        vi.stubGlobal("fetch", respondWith(409, { message: "User exists" }));

        const state = await register(INITIAL, form(ADA));

        expect(state).toMatchObject({
            outcome: "exists",
            message: REGISTER_COPY.exists,
            values: { email: ADA.email },
        });
        expect(set).not.toHaveBeenCalled();
    });

    it("says to wait when the backend throttles", async () => {
        vi.stubGlobal("fetch", respondWith(429, {}, { "Retry-After": "20" }));

        const state = await register(INITIAL, form(ADA));

        expect(state.message).toBe(SIGN_IN_COPY.throttled(20));
    });

    it("says the account exists but sign-in failed when no token comes back", async () => {
        vi.stubGlobal("fetch", respondWith(201, { data: {} }));

        const state = await register(INITIAL, form(ADA));

        expect(state).toMatchObject({
            outcome: "unsigned",
            message: SESSION_UNAVAILABLE,
        });
    });

    it("drops an empty phone, signs in and opens settings", async () => {
        vi.stubGlobal("fetch", respondWith(201, SESSION));

        await expect(register(INITIAL, form(ADA))).rejects.toThrow(
            `redirect:${SETTINGS_ROUTE}`,
        );
        const sent = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
        expect(sent).not.toHaveProperty("phoneNumber");
        expect(sent).not.toHaveProperty("terms");
        expect(set).toHaveBeenCalledWith(
            "session",
            "token",
            expect.objectContaining({ maxAge: expect.any(Number) }),
        );
    });
});
