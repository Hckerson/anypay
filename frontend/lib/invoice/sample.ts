import type { CreateInvoiceDto, InvoiceResponseDto } from "@/lib/contract/schemas";
import { fiatToUsdcMinor } from "@/lib/money";
import type { InvoiceSeed } from "@/lib/types/invoice-seed";

export const sampleInvoiceFrom = (input: CreateInvoiceDto, seed: InvoiceSeed): InvoiceResponseDto => {
    const rate = seed.fx.rates.find((item) => item.currency === input.fiatCurrency);
    return {
        ...seed.invoice,
        destination: input.destination,
        fiatCurrency: input.fiatCurrency,
        fiatMinor: input.fiatMinor,
        network: input.network,
        note: input.note ?? null,
        status: "OPEN",
        usdcReceivedMinor: "0",
        fxRateScaled: rate?.fxRateScaled ?? seed.invoice.fxRateScaled,
        usdcTargetMinor: rate ? fiatToUsdcMinor(input.fiatMinor, rate.decimals, rate.fxRateScaled, seed.fx.scale) : seed.invoice.usdcTargetMinor,
    };
};
