import { describe, expect, it } from "vitest";
import { BILL_SAMPLE_HOLD, BILL_SAMPLE_LINES } from "@/lib/data/bill-checkout";
import { billBoxOf, billSubtitle, priceLinesOf, runningOut, spokenFiat } from "@/lib/pay/bill-checkout";
import { BILL_STATUS_WORD, PRICE_HOLD_COPY } from "@/lib/pay/bill-checkout-copy";
import { PAY_COPY } from "@/lib/pay/pay-copy";

describe("bill checkout", () => {
    it("gives every invoice status a word and a subtitle", () => {
        expect(Object.keys(BILL_STATUS_WORD)).toHaveLength(6);
        Object.values(BILL_STATUS_WORD).forEach((word) => expect(word).not.toBe(""));
        expect(billSubtitle("OPEN", "INV-2048")).toBe("Bill INV-2048 · Due now");
        expect(billSubtitle("PAID", "INV-2048", "SOL")).toBe("Bill INV-2048 · Paid via SOL");
        expect(billSubtitle("PAID", "INV-2048")).toBe("Bill INV-2048 · Paid");
        expect(billBoxOf("PAID")).toBe("paid");
        expect(billBoxOf("OPEN")).toBe("due");
    });

    it("speaks the currency name", () => {
        expect(spokenFiat("2500000", "NGN")).toMatch(/^25,000 Nigerian naira$/i);
    });

    it("builds the price lines in order", () => {
        const labels = priceLinesOf(BILL_SAMPLE_LINES, BILL_SAMPLE_HOLD).map((line) => line.label);
        expect(labels).toEqual([
            PAY_COPY.youPay,
            PRICE_HOLD_COPY.method,
            PAY_COPY.merchantGets,
            PAY_COPY.feeRepaid,
            PAY_COPY.accountRent,
            PRICE_HOLD_COPY.arrival,
        ]);
        const own = priceLinesOf(BILL_SAMPLE_LINES, { sponsored: false, reimbursementUsdcMinor: null, rentLamports: "0" });
        expect(own.map((line) => line.label)).toEqual([PAY_COPY.youPay, PRICE_HOLD_COPY.method, PAY_COPY.merchantGets, PRICE_HOLD_COPY.arrival]);
    });

    it("flags the last seconds only", () => {
        expect(runningOut(12)).toBe(true);
        expect(runningOut(42)).toBe(false);
        expect(runningOut(0)).toBe(false);
        expect(runningOut(null)).toBe(false);
    });
});
