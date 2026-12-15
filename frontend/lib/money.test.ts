import { describe, expect, it } from "vitest";
import {
    formatFiat,
    formatToken,
    fiatToUsdcMinor,
    formatUsdc,
    formatUsdcAmount,
    isWithin,
    isZero,
    parseFiat,
    ratioPercent,
} from "./money";

describe("money", () => {
    it("formats fiat minor units with the currency sign and 2 decimals", () => {
        expect(formatFiat("1500000", "NGN")).toBe("₦15,000.00");
        expect(formatFiat("1700", "USD")).toBe("$17.00");
        expect(formatFiat("-250", "USD")).toBe("-$2.50");
    });

    it("rounds USDC up to the cent, never down", () => {
        expect(formatUsdc("1000001")).toBe("$1.01");
        expect(formatUsdc("1050210")).toBe("$1.06");
        expect(formatUsdc("1000000")).toBe("$1.00");
    });

    it("shows USDC amounts to 4 places, rounded up, never fewer than 2", () => {
        expect(formatUsdcAmount("1000376")).toBe("1.0004 USDC");
        expect(formatUsdcAmount("1000301")).toBe("1.0004 USDC");
        expect(formatUsdcAmount("12000000")).toBe("12.00 USDC");
        expect(formatUsdcAmount("1050000")).toBe("1.05 USDC");
        expect(formatUsdcAmount("1234567890")).toBe("1,234.5679 USDC");
    });

    it("keeps token precision, trims trailing zeros and rounds up", () => {
        expect(formatToken("1000840", 6, "USDC")).toBe("1.00084 USDC");
        expect(formatToken("123456789", 9, "SOL")).toBe("0.123457 SOL");
        expect(formatToken("5000000000", 9)).toBe("5");
    });

    it("rejects anything that is not an integer string", () => {
        expect(() => formatUsdc("1.5")).toThrow(RangeError);
        expect(isZero("0")).toBe(true);
    });

    it("gives a whole percent, floored and clamped to 0..100", () => {
        expect(ratioPercent("1250000", "2500000")).toBe(50);
        expect(ratioPercent("2499999", "2500000")).toBe(99);
        expect(ratioPercent("3000000", "2500000")).toBe(100);
        expect(ratioPercent("5", "0")).toBe(0);
        expect(ratioPercent("-5", "100")).toBe(0);
    });
});

describe("parseFiat", () => {
    it("reads whole and decimal amounts into minor units", () => {
        expect(parseFiat("25000")).toBe("2500000");
        expect(parseFiat("25,000.5")).toBe("2500050");
        expect(parseFiat(".75")).toBe("75");
    });

    it("rejects text, signs and extra decimals", () => {
        expect(parseFiat("abc")).toBeNull();
        expect(parseFiat("-5")).toBeNull();
        expect(parseFiat("1.234")).toBeNull();
        expect(parseFiat("")).toBeNull();
    });
});

describe("fiatToUsdcMinor", () => {
    it("matches the backend: rounds up to the next USDC minor unit", () => {
        expect(fiatToUsdcMinor("2500000", 2, "1500000000", 6)).toBe("16666667");
        expect(fiatToUsdcMinor("1000", 2, "1000000", 6)).toBe("10000000");
    });
});

describe("isWithin", () => {
    it("includes both limits", () => {
        expect(isWithin("100", "100", "200")).toBe(true);
        expect(isWithin("201", "100", "200")).toBe(false);
    });
});
