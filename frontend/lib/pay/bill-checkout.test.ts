import { describe, expect, it } from "vitest";
import { BILL_SAMPLE_HOLD, BILL_SAMPLE_LINES } from "@/lib/data/bill-checkout";
import { BILL_STATUS_STATES, billBoxOf, priceLinesOf, runningOut, spokenFiat } from "@/lib/pay/bill-checkout";
import { PAY_COPY } from "@/lib/pay/pay-copy";

describe("bill checkout", () => {
    it("gives every invoice status a word and a mark", () => {
        expect(Object.keys(BILL_STATUS_STATES)).toHaveLength(6);
        Object.values(BILL_STATUS_STATES).forEach((state) => {
            expect(state.label).not.toBe("");
            expect(state.kind).toBeDefined();
        });
        expect(billBoxOf("PAID")).toBe("paid");
        expect(billBoxOf("OPEN")).toBe("due");
    });

    it("speaks the currency name", () => {
        expect(spokenFiat("2500000", "NGN")).toMatch(/^25,000 Nigerian naira$/i);
    });

    it("builds the price lines in order", () => {
        const labels = priceLinesOf(BILL_SAMPLE_LINES, BILL_SAMPLE_HOLD).map((line) => line.label);
        expect(labels).toEqual([PAY_COPY.youPay, PAY_COPY.merchantGets, PAY_COPY.feeRepaid, PAY_COPY.accountRent]);
        const own = priceLinesOf(BILL_SAMPLE_LINES, { sponsored: false, reimbursementUsdcMinor: null, rentLamports: "0" });
        expect(own.map((line) => line.label)).toEqual([PAY_COPY.youPay, PAY_COPY.merchantGets]);
    });

    it("flags the last seconds only", () => {
        expect(runningOut(12)).toBe(true);
        expect(runningOut(42)).toBe(false);
        expect(runningOut(0)).toBe(false);
        expect(runningOut(null)).toBe(false);
    });
});
