"use client";

import { PlanChoiceRow } from "@/components/features/pay/plan-choice-row";
import { TokenOptionGroup } from "@/components/features/pay/token-option-group";
import { TokenOptionRow } from "@/components/features/pay/token-option-row";
import { RadioGroup } from "@/components/ui/radio-group";
import type { PlanResponseDto, TokenOptionDto } from "@/lib/contract/schemas";
import { PICKER_COPY } from "@/lib/pay/picker-constants";
import { groupOptions, type RankedOption } from "@/lib/pay/picker";

type TokenOptionListProps = {
    options: TokenOptionDto[];
    suggestedIndex: number | null;
    value: string | null;
    onValueChange: (value: string) => void;
    labelledBy: string;
    showPlan: boolean;
    plan: PlanResponseDto | undefined;
    planPending: boolean;
};

export function TokenOptionList({
    options,
    suggestedIndex,
    value,
    onValueChange,
    labelledBy,
    showPlan,
    plan,
    planPending,
}: TokenOptionListProps) {
    const { covers, partial } = groupOptions(options);
    const rows = (ranked: RankedOption[]) =>
        ranked.map(({ option, rank }) => (
            <TokenOptionRow
                key={option.mint}
                option={option}
                suggested={rank === suggestedIndex}
            />
        ));

    return (
        <RadioGroup
            value={value ?? ""}
            onValueChange={(next) => onValueChange(next)}
            aria-labelledby={labelledBy}
            className="gap-(--gaps-lg)"
        >
            {covers.length ? (
                <TokenOptionGroup title={PICKER_COPY.covers}>
                    {rows(covers)}
                </TokenOptionGroup>
            ) : null}
            {partial.length ? (
                <TokenOptionGroup title={PICKER_COPY.partial}>
                    {rows(partial)}
                </TokenOptionGroup>
            ) : null}
            {showPlan ? (
                <PlanChoiceRow plan={plan} pending={planPending} />
            ) : null}
        </RadioGroup>
    );
}
