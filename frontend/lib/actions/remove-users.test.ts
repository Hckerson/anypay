import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { USERS_ROUTE, userRoute } from "@/lib/dashboard/constants";
import { CANNOT_CHANGE_SELF } from "@/lib/users/mutations";
import { removeUsers } from "./remove-users";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: () => Promise.resolve({ get: () => undefined }) }));
vi.mock("@/lib/utils/session", () => ({ getSession: () => Promise.resolve({ sub: "me", role: "ADMIN" }) }));

const user = (id: string) => ({
    id,
    fullName: "Ada",
    email: `${id}@example.com`,
    walletAddress: null,
    phoneNumber: null,
    avatar: null,
    bio: null,
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: "2026-09-22T08:00:00.000Z",
    updatedAt: "2026-09-22T08:00:00.000Z",
    lastActive: null,
});

const reply = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

beforeEach(() => {
    vi.stubGlobal(
        "fetch",
        vi.fn((url: string) =>
            Promise.resolve(
                url.endsWith("/gone")
                    ? reply(404, { message: "User not found" })
                    : reply(200, { statusCode: 200, message: "ok", timestamp: "t", data: user(url.split("/").at(-1) ?? "") }),
            ),
        ),
    );
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.mocked(revalidatePath).mockClear();
});

describe("removeUsers", () => {
    it("deletes each user and refreshes the list", async () => {
        expect(await removeUsers(["a", "b"])).toEqual({ ok: true, data: { done: ["a", "b"], failed: [] } });
        const [, init] = vi.mocked(fetch).mock.calls[0];
        expect(init).toMatchObject({ method: "DELETE" });
        expect(revalidatePath).toHaveBeenCalledWith(USERS_ROUTE);
        expect(revalidatePath).toHaveBeenCalledWith(userRoute("a"));
    });

    it("reports the users the backend refused", async () => {
        expect(await removeUsers(["a", "gone"])).toEqual({ ok: true, data: { done: ["a"], failed: ["gone"] } });
    });

    it("carries the refusal back when nothing changed", async () => {
        expect(await removeUsers(["gone"])).toEqual({ ok: false, status: 404, message: "User not found" });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it("never removes the signed-in admin", async () => {
        expect(await removeUsers(["me"])).toEqual({ ok: false, status: 403, message: CANNOT_CHANGE_SELF });
        expect(fetch).not.toHaveBeenCalled();
    });
});
