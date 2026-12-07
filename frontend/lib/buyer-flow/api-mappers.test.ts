import { describe, expect, it } from "vitest";
import { mapInvoice, mapReceipt } from "@/lib/buyer-flow/api-mappers";

describe("buyer API response mapping", () => {
    it("maps the backend invoice contract into checkout and Solana Pay outputs", () => {
        const invoice = mapInvoice({
            id: "808e36e9-554b-45d0-8c8f-cfe0040045c5",
            status: "OPEN",
            network: "DEVNET",
            fiatCurrency: "NGN",
            fiatMinor: "25000000",
            usdcTargetMinor: "163398692",
            destination: "7mAPy6UhQ3Jk2wYvGqF8Fdm8nRvKxSVUQ9TsszBqWwX",
            reference: "F3Uo7UnEkjHZg77s22r8SPeSPqedk2u2f7ECph7D9Xjm",
        });

        expect(invoice.status).toBe("open");
        expect(invoice.checkoutUrl).toBe(`/pay/${invoice.id}`);
        expect(invoice.solanaPayUrl).toContain("amount=163.398692");
        expect(invoice.blinkUrl).toBe("");
    });

    it("aggregates multiple receipt payments and computes received variance", () => {
        const receipt = mapReceipt({
            id: "808e36e9-554b-45d0-8c8f-cfe0040045c5",
            status: "PAID",
            network: "DEVNET",
            fiatCurrency: "USD",
            fiatMinor: "25000",
            fxRateScaled: "100000000",
            usdcTargetMinor: "250000000",
            usdcReceivedMinor: "250500000",
            payments: [
                { mint: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU", inBaseUnits: "150000000", signature: "signature-1" },
                { mint: "So11111111111111111111111111111111111111112", inBaseUnits: "50000000", signature: "signature-2" },
            ],
        });

        expect(receipt.status).toBe("paid");
        expect(receipt.varianceMinor).toBe("500000");
        expect(receipt.tokenSymbol).toBe("Multiple");
        expect(receipt.tokenPaidDisplay).toContain("150 USDC");
        expect(receipt.tokenPaidDisplay).toContain("0.05 SOL");
        expect(receipt.signature).toBe("signature-1");
    });

    it("rejects malformed integer values returned by the API", () => {
        expect(() =>
            mapInvoice({
                id: "bad",
                status: "OPEN",
                network: "DEVNET",
                fiatCurrency: "USD",
                fiatMinor: "10.5",
                usdcTargetMinor: "1000000",
                destination: "wallet",
            }),
        ).toThrow("invalid invoice amount");
    });
});
