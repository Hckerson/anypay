import { describe, expect, it } from "vitest";
import { previewSampleActivity, previewSampleHistory, previewSampleScan } from "@/lib/data/preview";
import { PREVIEW_SAMPLE_ADDRESS } from "@/lib/pay/picker-constants";
import { candleFrame } from "@/lib/preview/chart";
import { ALLOCATION_SLICES } from "@/lib/preview/constants";
import { toFeed } from "@/lib/preview/feed";
import { axisLabel, fmtPrice } from "@/lib/preview/format";
import { amountError } from "@/lib/preview/plan-trial";
import { balanceSeries, dayChange, findToken, nextSort, slices, sortRows, toCandles, toRows } from "@/lib/preview/portfolio";

const scan = previewSampleScan(PREVIEW_SAMPLE_ADDRESS);
const history = previewSampleHistory();
const rows = toRows(scan, (mint) => history[`${mint}:7D`]);

describe("preview portfolio", () => {
    it("keeps the server order and shares that add up to the whole", () => {
        expect(rows.map((r) => r.option.mint)).toEqual(scan.tokens.map((t) => t.mint));
        expect(rows.reduce((t, r) => t + r.share, 0)).toBeCloseTo(100, 3);
    });

    it("sorts only on the user's choice and cycles back to server order", () => {
        expect(sortRows(rows, null)).toBe(rows);
        const first = nextSort(null, "price");
        expect(first).toEqual({ key: "price", desc: true });
        expect(sortRows(rows, first)[0].price).toBe(Math.max(...rows.map((r) => r.price)));
        const second = nextSort(first, "price");
        expect(second).toEqual({ key: "price", desc: false });
        expect(nextSort(second, "price")).toBeNull();
    });

    it("groups the tail into Other so no two slices share a colour", () => {
        const all = slices(rows);
        expect(all).toHaveLength(ALLOCATION_SLICES + 1);
        expect(all.at(-1)?.mint).toBeNull();
        expect(new Set(all.slice(0, -1).map((s) => s.identity)).size).toBe(ALLOCATION_SLICES);
    });

    it("derives the day change and a 7 day series from real balances", () => {
        expect(Number.isFinite(dayChange(rows).pct)).toBe(true);
        const series = balanceSeries(rows);
        expect(series.length).toBeGreaterThan(1);
        expect(series.every((v) => v > 0)).toBe(true);
    });

    it("finds a token by symbol, name or mint", () => {
        expect(findToken(rows, "bonk")?.symbol).toBe("BONK");
        expect(findToken(rows, "  ")).toBeUndefined();
    });

    it("frames candles with the last price inside the range", () => {
        const candles = toCandles(history[`${rows[0].option.mint}:30D`]);
        const frame = candleFrame(candles, rows[0].price);
        expect(candles).toHaveLength(30);
        expect(frame.y(rows[0].price)).toBeGreaterThan(0);
        expect(frame.y(rows[0].price)).toBeLessThan(100);
    });
});

describe("preview formatting and feed", () => {
    it("shows small prices with significant digits, not zeros", () => {
        expect(fmtPrice(0.00002341)).toBe("$0.00002341");
        expect(fmtPrice(142.78)).toBe("$142.78");
    });

    it("labels axes in UTC so server and client agree", () => {
        expect(axisLabel("24H", Date.UTC(2026, 11, 13, 9, 30) / 1000)).toBe("09:30");
    });

    it("describes activity in the wallet's own terms", () => {
        const feed = toFeed(previewSampleActivity(PREVIEW_SAMPLE_ADDRESS).items, scan, Date.UTC(2026, 11, 13, 12));
        expect(feed[0]).toMatchObject({ kind: "recv", title: "Received 2,400 USDC", value: "+$2,400.96" });
        expect(feed[1].title).toBe("Swapped SOL to JUP");
        expect(feed[2]).toMatchObject({ kind: "sell", value: "-$2,592.00" });
        expect(feed[3]).toMatchObject({ failed: true, value: null });
        expect(feed[0].href).toContain("/tx/");
    });

    it("checks a trial amount against the live limits", () => {
        const limit = { minMinor: "100", maxMinor: "1000000" };
        expect(amountError("", "USD", limit)).toBeDefined();
        expect(amountError("0.5", "USD", limit)).toMatch(/smallest/);
        expect(amountError("25", "USD", limit)).toBeUndefined();
    });
});
