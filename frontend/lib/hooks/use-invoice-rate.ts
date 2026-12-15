import type { FxResponseDto } from "@/lib/contract/schemas";
import type { FiatCurrency } from "@/lib/money";
import { useFx } from "@/lib/hooks/use-fx";
import { useInvoiceLimits } from "@/lib/hooks/use-invoice-limits";
import type { InvoiceLimit } from "@/lib/validations/invoice";

export const useInvoiceRate = (currency: FiatCurrency, fxSeed: FxResponseDto | null = null) => {
    const fx = useFx(fxSeed);
    const limits = useInvoiceLimits(fx.isError);
    const rate = fx.data?.rates.find((item) => item.currency === currency);
    const fallback = limits.data?.limits.find((item) => item.fiatCurrency === currency);
    const limit: InvoiceLimit | null = rate ?? fallback ?? null;
    return {
        rate,
        scale: fx.data?.scale,
        quotedAt: fx.data?.quotedAt,
        limit,
        rateState: fx.isPending ? "loading" : fx.isError ? "failed" : "ready",
        limitState: limit ? "ready" : fx.isPending || limits.isPending ? "loading" : "unavailable",
        retry: () => fx.refetch(),
    } as const;
};
