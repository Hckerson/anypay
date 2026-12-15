"use client";

import { Attribution } from "@/components/features/attribution";
import { Button } from "@/components/ui/button";
import { INVOICE_COPY } from "@/lib/invoice/constants";
import { type FiatCurrency, fiatToUsdcMinor, formatUsdcAmount } from "@/lib/money";
import type { FxRateDto } from "@/lib/contract/schemas";

type InvoiceRateProps = {
    currency: FiatCurrency;
    fiatMinor: string | null;
    rate: FxRateDto | undefined;
    scale: number | undefined;
    quotedAt: string | undefined;
    state: "loading" | "failed" | "ready";
    onRetry: () => void;
};

const TIME = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" });

export function InvoiceRate({ fiatMinor, rate, scale, quotedAt, state, onRetry }: InvoiceRateProps) {
    const usdc =
        fiatMinor && rate && scale !== undefined
            ? formatUsdcAmount(fiatToUsdcMinor(fiatMinor, rate.decimals, rate.fxRateScaled, scale))
            : null;
    return (
        <div className="flex flex-col gap-(--gaps-sm) rounded-md bg-background-muted px-(--paddings-md) py-(--paddings-sm)">
            <p aria-live="polite" className="figure min-h-5 text-base text-text">
                {state === "loading" ? <span className="text-text-secondary">{INVOICE_COPY.rateLoading}</span> : null}
                {state === "ready" && usdc ? INVOICE_COPY.equivalent(usdc) : null}
                {state === "ready" && !usdc ? <span className="text-text-secondary">{INVOICE_COPY.equivalentPrompt}</span> : null}
            </p>
            {state === "failed" ? (
                <div className="flex items-center gap-(--gaps-md) text-sm text-text-secondary">
                    {INVOICE_COPY.rateFailed}
                    <Button variant="outline" size="xs" onClick={onRetry}>{INVOICE_COPY.retry}</Button>
                </div>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-(--gaps-sm) text-caption text-text-secondary">
                <span>{quotedAt ? INVOICE_COPY.rateTime(TIME.format(new Date(quotedAt))) : null}</span>
                <Attribution source="coingecko" />
            </div>
        </div>
    );
}
