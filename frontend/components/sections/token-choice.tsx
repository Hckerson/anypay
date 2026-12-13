"use client";

import { Coins01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useId, useState, type ReactNode } from "react";
import { ExcludedTokenRow } from "@/components/features/excluded-token-row";
import { TokenMethodRow } from "@/components/features/token-method-row";
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from "@/components/patterns/empty-state";
import { RadioGroup } from "@/components/ui/radio-group";
import type { ScanResponseDto, TokenOptionDto } from "@/lib/contract/schemas";
import { PICKER_COPY } from "@/lib/pay/picker-constants";
import { BILL_LIST, BILL_STACK, METHOD_GROUP_HEADING } from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

type TokenChoiceProps = {
    scan: Pick<ScanResponseDto, "options" | "excluded" | "suggestedIndex">;
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (mint: string | null) => void;
    renderDetail?: (option: TokenOptionDto, cancel: () => void) => ReactNode;
    empty?: ReactNode;
    stale?: boolean;
    className?: string;
};

export function TokenChoice({ scan, value, defaultValue, onValueChange, renderDetail, empty, stale = false, className }: TokenChoiceProps) {
    const { options, excluded, suggestedIndex } = scan;
    const id = useId();
    const suggested = suggestedIndex === null ? null : (options[suggestedIndex]?.mint ?? null);
    const [inner, setInner] = useState<string | null>(defaultValue === undefined ? suggested : defaultValue);
    const selected = value === undefined ? inner : value;

    const choose = (next: string | null) => {
        if (value === undefined) setInner(next);
        onValueChange?.(next);
    };
    const cancel = () => choose(null);

    return (
        <div aria-busy={stale || undefined} className={cn(BILL_STACK, stale && "opacity-60", className)}>
            <p className="sr-only" role="status">
                {stale ? PICKER_COPY.loading : PICKER_COPY.found(options.length)}
            </p>
            {options.length > 0 ? (
                <section aria-labelledby={`${id}-options`}>
                    <h3 id={`${id}-options`} className={METHOD_GROUP_HEADING}>
                        {PICKER_COPY.title}
                    </h3>
                    <RadioGroup
                        aria-labelledby={`${id}-options`}
                        value={selected}
                        onValueChange={(next) => choose(next as string)}
                        className={BILL_LIST}
                    >
                        {options.map((option) => (
                            <TokenMethodRow
                                key={option.mint}
                                option={option}
                                selected={selected === option.mint}
                                suggested={suggested === option.mint}
                                detail={selected === option.mint ? renderDetail?.(option, cancel) : undefined}
                            />
                        ))}
                    </RadioGroup>
                </section>
            ) : (
                <EmptyState variant="compact" role="status">
                    <EmptyStateMedia>
                        <HugeiconsIcon icon={Coins01Icon} aria-hidden />
                    </EmptyStateMedia>
                    <EmptyStateContent>
                        <EmptyStateHeader>
                            <EmptyStateTitle>{PICKER_COPY.empty}</EmptyStateTitle>
                            <EmptyStateDescription>{PICKER_COPY.emptyHint}</EmptyStateDescription>
                        </EmptyStateHeader>
                    </EmptyStateContent>
                </EmptyState>
            )}
            {options.length === 0 ? empty : null}
            {excluded.length > 0 ? (
                <section aria-labelledby={`${id}-excluded`}>
                    <h3 id={`${id}-excluded`} className={METHOD_GROUP_HEADING}>
                        {PICKER_COPY.excluded}
                    </h3>
                    <ul className={BILL_LIST}>
                        {excluded.map((token) => (
                            <ExcludedTokenRow key={token.mint} token={token} />
                        ))}
                    </ul>
                </section>
            ) : null}
        </div>
    );
}
