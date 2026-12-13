import { beforeEach, describe, expect, it, vi } from "vitest";

const backendFetch = vi.fn();
vi.mock("@/lib/api-server", () => ({ backendFetch, readJson: (r: Response) => r.json().catch(() => null) }));
vi.mock("@/lib/utils/samples", () => ({ samplesOn: () => false }));

const envelope = (data: unknown, status = 200) =>
    new Response(JSON.stringify({ statusCode: status, message: "ok", timestamp: "t", data }), { status });

describe("getSignupStats", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-13T10:00:00Z"));
        backendFetch.mockReset();
    });

    it("uses the period totals for the current and previous buckets", async () => {
        backendFetch.mockImplementation(async (path: string) => {
            if (path.includes("series"))
                return envelope({ period: "day", start: "x", end: "y", points: ["07", "08", "09", "10", "11", "12", "13"].map((d) => ({ key: `2026-12-${d}`, value: 1 })) });
            const date = new URL(`http://h${path}`).searchParams.get("date");
            const start = date ? `${date}T00:00:00.000Z` : "2026-12-13T00:00:00.000Z";
            const total = date === "2026-12-12" ? 40 : date === "2026-12-06" ? 3 : date ? 0 : 50;
            return envelope({ period: "day", start, end: start, total });
        });
        const { getSignupStats } = await import("@/lib/dashboard/stats");
        const result = await getSignupStats("day");
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        const totals = result.data.points.map((p) => p.values.reduce((a, b) => a + b, 0));
        expect(totals).toEqual([1, 1, 1, 1, 1, 40, 50]);
        expect(result.data.prior.values.reduce((a, b) => a + b, 0)).toBe(3);
        expect(result.data.prior.key).toBe("2026-12-06");
    });

    it("passes a refusal through with its status", async () => {
        backendFetch.mockResolvedValue(envelope(null, 403));
        const { getSignupStats } = await import("@/lib/dashboard/stats");
        const result = await getSignupStats("month");
        expect(result).toMatchObject({ ok: false, status: 403 });
    });
});
