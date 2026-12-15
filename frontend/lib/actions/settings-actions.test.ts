import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE } from "@/lib/constants";
import { SIGNED_OUT_MESSAGE } from "@/lib/dashboard/constants";
import { PASSWORD_UNAVAILABLE } from "@/lib/settings/constants";
import { getSession } from "@/lib/utils/session";
import { changePassword } from "./change-password";
import { updateProfile } from "./update-profile";

vi.mock("@/lib/utils/session", () => ({
    getSession: vi.fn(),
    SESSION_COOKIE_OPTIONS: { path: "/", maxAge: 60 },
}));

const set = vi.fn();

vi.mock("next/headers", () => ({
    cookies: () => Promise.resolve({ get: () => undefined, set }),
}));

const PROFILE = { fullName: "Ada Lovelace", email: "ada@example.com" };
const PASSWORDS = {
    currentPassword: "old-horse",
    newPassword: "correct-horse",
};

const respondWith = (status: number, payload: unknown) =>
    vi
        .fn()
        .mockResolvedValue(new Response(JSON.stringify(payload), { status }));

beforeEach(() => {
    vi.mocked(getSession).mockResolvedValue({ sub: "usr_1" } as never);
});

afterEach(() => {
    vi.unstubAllGlobals();
    set.mockReset();
});

describe("updateProfile", () => {
    it("refuses without a session and never calls the backend", async () => {
        vi.mocked(getSession).mockResolvedValue(null);
        vi.stubGlobal("fetch", respondWith(200, {}));

        expect(await updateProfile(PROFILE)).toEqual({
            ok: false,
            status: 401,
            message: SIGNED_OUT_MESSAGE,
        });
        expect(fetch).not.toHaveBeenCalled();
    });

    it("patches the signed-in user only", async () => {
        vi.stubGlobal("fetch", respondWith(409, { message: "Email taken" }));

        const result = await updateProfile(PROFILE);

        expect(vi.mocked(fetch).mock.calls[0][0]).toMatch(
            /\/api\/users\/usr_1$/,
        );
        expect(result).toMatchObject({ ok: false, status: 409 });
    });

    it("refuses an empty name before reaching the backend", async () => {
        vi.stubGlobal("fetch", respondWith(200, {}));

        const result = await updateProfile({ ...PROFILE, fullName: " " });

        expect(result).toMatchObject({ ok: false, status: 400 });
        expect(fetch).not.toHaveBeenCalled();
    });
});

describe("changePassword", () => {
    it("explains plainly when the backend has no password endpoint yet", async () => {
        vi.stubGlobal("fetch", respondWith(404, { message: "Cannot POST" }));

        expect(await changePassword(PASSWORDS)).toEqual({
            ok: false,
            status: 404,
            message: PASSWORD_UNAVAILABLE,
        });
    });

    it("saves the fresh session and hands the browser only the user", async () => {
        const user = {
            id: "usr_1",
            name: "Ada Lovelace",
            email: "ada@example.com",
            walletAddress: null,
            role: "USER",
        };
        vi.stubGlobal(
            "fetch",
            respondWith(200, {
                statusCode: 200,
                message: "Success",
                timestamp: "2026-12-15T12:00:00.000Z",
                data: { user, accessToken: "fresh-token" },
            }),
        );

        const result = await changePassword(PASSWORDS);

        expect(result).toEqual({ ok: true, data: user });
        expect(JSON.stringify(result)).not.toContain("fresh-token");
        expect(vi.mocked(fetch).mock.calls[0][0]).toMatch(
            /\/api\/users\/me\/password$/,
        );
        expect(set).toHaveBeenCalledWith(
            SESSION_COOKIE,
            "fresh-token",
            expect.objectContaining({ path: "/" }),
        );
    });

    it("keeps the cookie when the current password is wrong", async () => {
        vi.stubGlobal(
            "fetch",
            respondWith(400, { message: "Your current password is incorrect" }),
        );

        expect(await changePassword(PASSWORDS)).toEqual({
            ok: false,
            status: 400,
            message: "Your current password is incorrect",
        });
        expect(set).not.toHaveBeenCalled();
    });

    it("refuses a new password below the minimum length", async () => {
        vi.stubGlobal("fetch", respondWith(200, {}));

        const result = await changePassword({ ...PASSWORDS, newPassword: "x" });

        expect(result).toMatchObject({ ok: false, status: 400 });
        expect(fetch).not.toHaveBeenCalled();
    });
});
