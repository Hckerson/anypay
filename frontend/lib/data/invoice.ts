import { CHECKOUT_SAMPLE_INVOICE, CHECKOUT_SAMPLE_LINKS } from "@/lib/data/checkout";
import type { InvoiceSeed } from "@/lib/types/invoice-seed";

export const INVOICE_SAMPLE_SEED: InvoiceSeed = {
    health: { liveEnabled: false, network: "DEVNET", status: "ok" },
    fx: {
        quotedAt: "2026-12-13T15:00:00Z",
        scale: 6,
        source: "sample",
        rates: [
            { currency: "NGN", decimals: 2, fxRateScaled: "1367600000", minMinor: "10000", maxMinor: "500000000" },
            { currency: "USD", decimals: 2, fxRateScaled: "1000000", minMinor: "100", maxMinor: "1000000" },
            { currency: "EUR", decimals: 2, fxRateScaled: "952000", minMinor: "100", maxMinor: "1000000" },
            { currency: "GBP", decimals: 2, fxRateScaled: "791000", minMinor: "100", maxMinor: "1000000" },
        ],
    },
    invoice: CHECKOUT_SAMPLE_INVOICE,
    links: CHECKOUT_SAMPLE_LINKS,
};
