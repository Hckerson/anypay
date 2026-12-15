import { afterEach, describe, expect, it, vi } from "vitest";
import { readPublic } from "@/lib/public-read";

const respond = (status: number, body: unknown = null) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status }));

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("readPublic", () => {
    it("returns the envelope data when the backend answers", async () => {
        vi.stubGlobal("fetch", respond(200, { data: { id: "a" } }));
        await expect(readPublic("/api/x")).resolves.toEqual({ state: "found", data: { id: "a" } });
    });

    it.each([400, 404, 422])("treats %i as missing", async (status) => {
        vi.stubGlobal("fetch", respond(status));
        await expect(readPublic("/api/x")).resolves.toEqual({ state: "missing" });
    });

    it("treats other statuses as a failure instead of throwing", async () => {
        vi.stubGlobal("fetch", respond(503));
        await expect(readPublic("/api/x")).resolves.toEqual({ state: "failed" });
    });

    it("treats an unreachable backend as a failure instead of throwing", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("fetch failed"))));
        await expect(readPublic("/api/x")).resolves.toEqual({ state: "failed" });
    });
});
