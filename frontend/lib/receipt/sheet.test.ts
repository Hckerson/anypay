import { describe, expect, it } from "vitest";
import { CHECKOUT_SAMPLE_INVOICE } from "@/lib/data/checkout";
import { CHECKOUT_SAMPLE_RECEIPT, RECEIPT_SAMPLE, RECEIPT_SAMPLE_INVOICE } from "@/lib/data/receipt";
import { receiptSheetOf } from "@/lib/receipt/sheet";

describe("receiptSheetOf", () => {
    it("states a paid receipt with its stamp, overpay and nothing left to pay", () => {
        const sheet = receiptSheetOf(RECEIPT_SAMPLE, RECEIPT_SAMPLE_INVOICE);
        expect(sheet.title).toBe("Bill paid");
        expect(sheet.stamp).toEqual({ label: "PAID", tone: "success" });
        expect(sheet.totals.overpaid).toBe("0.03 USDC");
        expect(sheet.totals.dueMinor).toBe("0");
        expect(sheet.totals.rate).toBe("1.00 USDC = ₦1,367.60");
        expect(sheet.totals.verifiedAt?.text).toContain("UTC");
        expect(sheet.pay).toBeNull();
    });

    it("links each payment to the explorer on the invoice's cluster", () => {
        const [row] = receiptSheetOf(RECEIPT_SAMPLE, RECEIPT_SAMPLE_INVOICE).rows;
        expect(row.amount).toBe("0.061 SOL");
        expect(row.settled).toBe("11.42 USDC");
        expect(row.signature?.href).toMatch(/^https:\/\/solscan\.io\/tx\/.+\?cluster=devnet$/);
    });

    it("never calls a part-paid bill paid, and routes back to the checkout", () => {
        const sheet = receiptSheetOf(CHECKOUT_SAMPLE_RECEIPT, CHECKOUT_SAMPLE_INVOICE);
        expect(sheet.stamp.label).not.toMatch(/^PAID$/);
        expect(sheet.body).toContain("6.28 USDC");
        expect(sheet.pay).toEqual({ href: CHECKOUT_SAMPLE_INVOICE.checkoutPath, label: "Pay the rest" });
        expect(sheet.totals.overpaid).toBeNull();
    });

    it("states vendor and note as unavailable when the invoice read failed", () => {
        const sheet = receiptSheetOf(RECEIPT_SAMPLE, null);
        expect(sheet.paidTo).toBeNull();
        expect(sheet.note).toBe("Unavailable");
        expect(sheet.reference).toBeNull();
    });

    it("treats a paid receipt with no payments as not paid", () => {
        const sheet = receiptSheetOf({ ...RECEIPT_SAMPLE, payments: [] }, RECEIPT_SAMPLE_INVOICE);
        expect(sheet.title).not.toBe("Bill paid");
    });
});
