import { describe, expect, it } from "vitest";
import { INVOICE_SAMPLE_SEED } from "@/lib/data/invoice";
import { sampleInvoiceFrom } from "@/lib/invoice/sample";

const input = { destination: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU", fiatCurrency: "NGN", fiatMinor: "2500000", network: "DEVNET" } as const;

describe("sampleInvoiceFrom", () => {
    it("prices the entered amount at the sample rate", () => {
        const invoice = sampleInvoiceFrom(input, INVOICE_SAMPLE_SEED);
        expect(invoice.fiatMinor).toBe("2500000");
        expect(invoice.usdcTargetMinor).toBe("18280199");
        expect(invoice.status).toBe("OPEN");
        expect(invoice.note).toBeNull();
    });

    it("keeps the sample checkout link so it opens", () => {
        expect(sampleInvoiceFrom(input, INVOICE_SAMPLE_SEED).checkoutPath).toBe(INVOICE_SAMPLE_SEED.invoice.checkoutPath);
    });
});
