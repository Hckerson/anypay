import { afterEach, describe, expect, it, vi } from "vitest";
import { ROLE_HOME } from "@/lib/dashboard/constants";
import { SIGN_IN_STATE } from "@/lib/wallet/connect-copy";
import { walletSignIn } from "./wallet-sign-in";

const set = vi.fn();

vi.mock("next/headers", () => ({
    cookies: () => Promise.resolve({ get: () => undefined, set }),
}));

const respondWith = (status: number, payload: unknown, headers = {}) =>
    vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(payload), { status, headers })));

const INPUT = {
    nonce: "0123456789abcdef0123456789abcdef",
    address: "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin",
    publicKey: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
    signedMessage: "aGVsbG8=",
    signature: "c2lnbmF0dXJl",
};

const sessionFor = (role: "ADMIN" | "USER") => ({
    success: true,
    statusCode: 200,
    message: "ok",
    data: {
        accessToken: "token",
        user: { id: "u", email: null, walletAddress: INPUT.address, name: "9xQe…VFin", role },
    },
});

afterEach(() => {
    vi.unstubAllGlobals();
    set.mockClear();
});

describe("walletSignIn", () => {
    it("saves the session cookie and sends each role to its home", async () => {
        vi.stubGlobal("fetch", respondWith(200, sessionFor("ADMIN")));

        await expect(walletSignIn(INPUT)).resolves.toEqual({ ok: true, home: ROLE_HOME.ADMIN });
        expect(set).toHaveBeenCalledWith("session", "token", expect.objectContaining({ httpOnly: true }));
    });

    it("tells an expired sign-in from a bad signature", async () => {
        vi.stubGlobal("fetch", respondWith(401, { message: "Sign-in expired. Start again." }));
        await expect(walletSignIn(INPUT)).resolves.toEqual({ ok: false, state: SIGN_IN_STATE.expired });

        vi.stubGlobal("fetch", respondWith(401, { message: "The wallet signature did not match this sign-in" }));
        await expect(walletSignIn(INPUT)).resolves.toEqual({ ok: false, state: SIGN_IN_STATE.failed });
        expect(set).not.toHaveBeenCalled();
    });

    it("names a suspended account and a throttled caller", async () => {
        vi.stubGlobal("fetch", respondWith(403, { message: "This account is suspended" }));
        await expect(walletSignIn(INPUT)).resolves.toEqual({ ok: false, state: SIGN_IN_STATE.suspended });

        vi.stubGlobal("fetch", respondWith(429, {}, { "Retry-After": "20" }));
        await expect(walletSignIn(INPUT)).resolves.toEqual({ ok: false, state: SIGN_IN_STATE.throttled, retryAfter: 20 });
    });

    it("refuses a malformed body without calling the backend", async () => {
        vi.stubGlobal("fetch", respondWith(200, {}));

        await expect(walletSignIn({ ...INPUT, nonce: "x" })).resolves.toEqual({ ok: false, state: SIGN_IN_STATE.failed });
        expect(fetch).not.toHaveBeenCalled();
    });
});
