import { afterEach, describe, expect, it, vi } from "vitest";
import { DASHBOARD_ROUTE, INVALID_CREDENTIALS } from "@/lib/constants";
import { safeNext } from "@/lib/utils/safe-next";
import { signIn } from "./sign-in";

const set = vi.fn();

vi.mock("next/headers", () => ({
    cookies: () => Promise.resolve({ get: () => undefined, set }),
}));

vi.mock("next/navigation", () => ({
    redirect: vi.fn((to: string) => {
        throw new Error(`redirect:${to}`);
    }),
}));

const INITIAL = { email: "", message: "", errors: {} };

const form = (fields: Record<string, string>) => {
    const data = new FormData();
    Object.entries(fields).forEach(([key, value]) => data.set(key, value));
    return data;
};

const respondWith = (status: number, payload: unknown) =>
    vi
        .fn()
        .mockResolvedValue(new Response(JSON.stringify(payload), { status }));

afterEach(() => {
    vi.unstubAllGlobals();
    set.mockClear();
});

describe("signIn", () => {
    it("names the missing fields without calling the backend", async () => {
        vi.stubGlobal("fetch", respondWith(200, {}));

        const state = await signIn(INITIAL, form({ email: "nope" }));

        expect(Object.keys(state.errors).sort()).toEqual(["email", "password"]);
        expect(fetch).not.toHaveBeenCalled();
    });

    it("keeps the email and says plainly when the backend refuses", async () => {
        vi.stubGlobal("fetch", respondWith(401, { message: "Unauthorized" }));

        const state = await signIn(
            INITIAL,
            form({ email: "ada@example.com", password: "wrong" }),
        );

        expect(state).toEqual({
            email: "ada@example.com",
            message: INVALID_CREDENTIALS,
            errors: {},
        });
        expect(set).not.toHaveBeenCalled();
    });

    it("sets the session cookie and returns to the page that sent them", async () => {
        vi.stubGlobal(
            "fetch",
            respondWith(200, {
                success: true,
                statusCode: 200,
                message: "ok",
                data: {
                    accessToken: "token",
                    user: { id: "u", email: "a@b.co", name: "A", role: "USER" },
                },
            }),
        );

        await expect(
            signIn(
                INITIAL,
                form({
                    email: "a@b.co",
                    password: "secret",
                    next: "/dashboard/settings",
                }),
            ),
        ).rejects.toThrow("redirect:/dashboard/settings");
        expect(set).toHaveBeenCalledWith("session", "token", expect.anything());
    });
});

describe("safeNext", () => {
    it.each(["https://evil.example", "//evil.example", "/\\evil", undefined])(
        "sends %s to the dashboard",
        (value) => expect(safeNext(value)).toBe(DASHBOARD_ROUTE),
    );
});
