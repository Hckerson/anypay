import { useId } from "react";
import { Amount } from "@/components/common/amount";
import { TokenLogo } from "@/components/common/token-logo";
import { SafetyBadge } from "@/components/features/pay/safety-badge";
import { SafetyReasons } from "@/components/features/pay/safety-reasons";
import { Badge } from "@/components/ui/badge";
import {
    RadioGroupCard,
    RadioGroupCardBody,
    RadioGroupCardDescription,
    RadioGroupCardTitle,
} from "@/components/ui/radio-group-card";
import type { TokenOptionDto } from "@/lib/contract/schemas";
import { PICKER_COPY, PICKER_ROW_ID_PREFIX } from "@/lib/pay/picker-constants";
import {
    isRisky,
    microToCents,
    premiumPercent,
    tokenLabel,
} from "@/lib/pay/picker";
import { cn } from "@/lib/utils/cn";

type TokenOptionRowProps = {
    option: TokenOptionDto;
    suggested: boolean;
};

export function TokenOptionRow({ option, suggested }: TokenOptionRowProps) {
    const reasonsId = useId();
    const risky = isRisky(option);
    const label = tokenLabel(option.symbol, option.name, option.mint);
    const premium = premiumPercent(option.premiumBps);

    return (
        <RadioGroupCard
            value={option.mint}
            id={`${PICKER_ROW_ID_PREFIX}${option.mint}`}
            tone={risky ? "error" : "accent"}
            aria-describedby={option.reasons.length ? reasonsId : undefined}
            className={cn("min-h-row", risky && "border-s-error border-s-2")}
        >
            <RadioGroupCardBody className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-(--gaps-md) gap-y-(--gaps-xs) md:grid-cols-[minmax(0,1fr)_11rem_9rem_7rem] md:items-center">
                <span className="flex min-w-0 items-center gap-(--gaps-sm) md:order-1">
                    <TokenLogo src={option.logoUrl} symbol={label} decorative />
                    <span className="flex min-w-0 flex-col">
                        <RadioGroupCardTitle>
                            {label}
                            {suggested ? (
                                <Badge variant="highlight" size="sm">
                                    {PICKER_COPY.suggested}
                                </Badge>
                            ) : null}
                        </RadioGroupCardTitle>
                        {option.name && option.name !== label ? (
                            <RadioGroupCardDescription
                                className="truncate"
                                title={option.name}
                            >
                                {option.name}
                            </RadioGroupCardDescription>
                        ) : null}
                    </span>
                </span>
                <span className="flex flex-col items-end md:contents">
                    <Amount
                        value={microToCents(option.valueUsdMicro)}
                        kind="fiat"
                        currency="USD"
                        size="sm"
                        className="justify-end md:order-4"
                    />
                    <Amount
                        value={option.balanceBaseUnits}
                        kind="token"
                        decimals={option.decimals}
                        symbol={option.symbol ?? undefined}
                        size="sm"
                        className="text-text-secondary justify-end md:order-3"
                    />
                </span>
                <span className="col-span-full flex flex-wrap items-center gap-(--gaps-xs) md:order-2 md:col-span-1">
                    <SafetyBadge level={option.safety} size="sm" />
                    {premium ? (
                        <Badge variant="outline" size="sm">
                            <span className="font-mono">{`+${premium}`}</span>
                            {PICKER_COPY.premium}
                        </Badge>
                    ) : null}
                </span>
                <SafetyReasons
                    id={reasonsId}
                    reasons={option.reasons}
                    className="col-span-full md:order-5"
                />
            </RadioGroupCardBody>
        </RadioGroupCard>
    );
}
