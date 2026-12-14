import { describe, expect, it } from "vitest";
import type { TokenOptionDto } from "@/lib/contract/schemas";
import {
    groupOptions,
    isRisky,
    microToCents,
    needsPlan,
    premiumPercent,
    safetyOf,
    tokenLabel,
} from "@/lib/pay/picker";

const option = (overrides: Partial<TokenOptionDto>): TokenOptionDto => ({
    balanceBaseUnits: "1000000",
    change24hBps: null,
    covers: true,
    decimals: 6,
    feeCovered: false,
    logoUrl: null,
    mint: "So11111111111111111111111111111111111111112",
    name: null,
    premiumBps: null,
    priceUsdScaled: "1",
    reasons: [],
    safety: "SAFE",
    symbol: "SOL",
    valueUsdMicro: "1000000",
    ...overrides,
});

describe("groupOptions", () => {
    it("splits by covers and keeps the server's order and rank", () => {
        const options = [
            option({ mint: "a", covers: true }),
            option({ mint: "b", covers: false }),
            option({ mint: "c", covers: true }),
        ];
        const { covers, partial } = groupOptions(options);
        expect(covers.map((r) => [r.option.mint, r.rank])).toEqual([
            ["a", 0],
            ["c", 2],
        ]);
        expect(partial.map((r) => [r.option.mint, r.rank])).toEqual([["b", 1]]);
    });
});

describe("needsPlan", () => {
    it("is true only when options exist and none covers", () => {
        expect(needsPlan([])).toBe(false);
        expect(needsPlan([option({ covers: false })])).toBe(true);
        expect(
            needsPlan([option({ covers: false }), option({ covers: true })]),
        ).toBe(false);
    });
});

describe("safety helpers", () => {
    it("treats an unchecked token as UNKNOWN", () => {
        expect(safetyOf(null)).toBe("UNKNOWN");
        expect(safetyOf("CAUTION")).toBe("CAUTION");
    });

    it("flags only RISKY as risky", () => {
        expect(isRisky(option({ safety: "RISKY" }))).toBe(true);
        expect(isRisky(option({ safety: null }))).toBe(false);
    });
});

describe("tokenLabel", () => {
    it("falls back from symbol to name to a shortened mint", () => {
        expect(tokenLabel("BONK", "Bonk", "m")).toBe("BONK");
        expect(tokenLabel(null, "Bonk", "m")).toBe("Bonk");
        expect(tokenLabel(null, null, "ABCDEFGHWXYZ")).toBe("ABCD…WXYZ");
    });
});

describe("premiumPercent", () => {
    it("shows a positive premium only", () => {
        expect(premiumPercent(null)).toBeNull();
        expect(premiumPercent(0)).toBeNull();
        expect(premiumPercent(35)).toBe("0.35%");
        expect(premiumPercent(250)).toBe("2.5%");
    });
});

describe("microToCents", () => {
    it("rounds micro-dollars up to whole cents", () => {
        expect(microToCents("1000000")).toBe("100");
        expect(microToCents("1000001")).toBe("101");
        expect(microToCents("0")).toBe("0");
    });
});
