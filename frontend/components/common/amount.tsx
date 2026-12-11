import {
    formatFiat,
    formatToken,
    formatUsdc,
    type FiatCurrency,
} from "@/lib/money";
import { DEFAULT_FIAT_CURRENCY, USDC_SYMBOL } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

type AmountProps = {
    value: string;
    kind: "fiat" | "usdc" | "token";
    currency?: FiatCurrency;
    decimals?: number;
    symbol?: string;
    size?: "hero" | "lg" | "base" | "sm";
    className?: string;
};

const SIZE_CLASSES = {
    hero: "font-display text-h1",
    lg: "font-display text-h3",
    base: "text-base",
    sm: "text-sm",
} as const;

export function Amount({
    value,
    kind,
    currency = DEFAULT_FIAT_CURRENCY,
    decimals = 0,
    symbol,
    size = "base",
    className,
}: AmountProps) {
    const figure =
        kind === "fiat"
            ? formatFiat(value, currency)
            : kind === "usdc"
              ? formatUsdc(value).replace("$", "")
              : formatToken(value, decimals);
    const ticker =
        kind === "usdc" ? USDC_SYMBOL : kind === "token" ? symbol : undefined;

    return (
        <span
            className={cn(
                "inline-flex flex-wrap items-baseline gap-x-1 tabular-nums",
                SIZE_CLASSES[size],
                kind !== "fiat" && size !== "hero" && "font-mono",
                className,
            )}
        >
            <span className="whitespace-nowrap">{figure}</span>
            {ticker ? (
                <span className="text-micro text-text-secondary font-mono whitespace-nowrap">
                    {ticker}
                </span>
            ) : null}
        </span>
    );
}
