import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { USERS_ROUTE, userRoute } from "@/lib/dashboard/constants";
import { CANNOT_CHANGE_SELF } from "@/lib/users/mutations";
import { updateUsers } from "./update-users";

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

describe("updateUsers", () => {
    it("patches each user's role and refreshes the list", async () => {
        expect(await updateUsers(["a", "b"], { role: "ADMIN" })).toEqual({ ok: true, data: { done: ["a", "b"], failed: [] } });
        const [, init] = vi.mocked(fetch).mock.calls[0];
        expect(init).toMatchObject({ method: "PATCH", body: JSON.stringify({ role: "ADMIN" }) });
        expect(revalidatePath).toHaveBeenCalledWith(USERS_ROUTE);
        expect(revalidatePath).toHaveBeenCalledWith(userRoute("a"));
        expect(revalidatePath).toHaveBeenCalledWith(userRoute("b"));
    });

    it("reports the users the backend refused", async () => {
        expect(await updateUsers(["a", "gone"], { status: "SUSPENDED" })).toEqual({ ok: true, data: { done: ["a"], failed: ["gone"] } });
    });

    it("carries the refusal back when nothing changed", async () => {
        expect(await updateUsers(["gone"], { status: "SUSPENDED" })).toEqual({ ok: false, status: 404, message: "User not found" });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it("lets the signed-in admin change their own account on its own (owner row 67)", async () => {
        expect(await updateUsers(["me"], { role: "USER" })).toEqual({ ok: true, data: { done: ["me"], failed: [] } });
        expect(revalidatePath).toHaveBeenCalledWith(userRoute("me"));
    });

    it("never changes the signed-in admin inside a bulk change", async () => {
        expect(await updateUsers(["a", "me"], { role: "USER" })).toEqual({ ok: false, status: 403, message: CANNOT_CHANGE_SELF });
        expect(fetch).not.toHaveBeenCalled();
    });
});
