import { afterEach, describe, expect, it, vi } from "vitest";
import { billReadFails } from "@/lib/bill-outage";
import { CHECKOUT_SAMPLE_ID } from "@/lib/data/checkout";

const ID = "00000000-0000-4000-8000-000000000001";

const respond = (status: number) => vi.fn(async () => new Response(JSON.stringify({ data: {} }), { status }));

afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
});

describe("billReadFails", () => {
    it("flags a bill or receipt page when the backend fails or is unreachable", async () => {
        vi.stubGlobal("fetch", respond(503));
        await expect(billReadFails(`/pay/${ID}`)).resolves.toBe(true);
        vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("fetch failed"))));
        await expect(billReadFails(`/receipt/${ID}`)).resolves.toBe(true);
    });

    it("keeps unknown ids and live bills out of the outage path", async () => {
        vi.stubGlobal("fetch", respond(404));
        await expect(billReadFails(`/pay/${ID}`)).resolves.toBe(false);
        vi.stubGlobal("fetch", respond(200));
        await expect(billReadFails(`/receipt/${ID}`)).resolves.toBe(false);
    });

    it("never calls the backend for other routes or sample ids", async () => {
        const fetch = respond(503);
        vi.stubGlobal("fetch", fetch);
        vi.stubEnv("NODE_ENV", "development");
        await expect(billReadFails("/pay")).resolves.toBe(false);
        await expect(billReadFails(`/pay/${ID}/opengraph-image`)).resolves.toBe(false);
        await expect(billReadFails("/preview")).resolves.toBe(false);
        await expect(billReadFails(`/pay/${CHECKOUT_SAMPLE_ID}`)).resolves.toBe(false);
        expect(fetch).not.toHaveBeenCalled();
    });
});
