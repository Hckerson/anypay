import { useId } from "react";
import { SafetyBadge } from "@/components/features/pay/safety-badge";
import { SafetyReasons } from "@/components/features/pay/safety-reasons";
import {
    DescriptionList,
    DescriptionListDetail,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/patterns/description-list";
import type { PlanSkippedDto } from "@/lib/contract/schemas";
import { PICKER_COPY } from "@/lib/pay/picker-constants";
import { tokenLabel } from "@/lib/pay/picker";

type SkippedTokenListProps = { tokens: PlanSkippedDto[] };

export function SkippedTokenList({ tokens }: SkippedTokenListProps) {
    const titleId = useId();
    if (tokens.length === 0) return null;

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-(--gaps-xs)">
            <h3 id={titleId} className="text-label text-text-secondary">
                {`${PICKER_COPY.skipped} (${tokens.length})`}
            </h3>
            <p className="text-caption text-text-secondary">
                {PICKER_COPY.skippedBody}
            </p>
            <DescriptionList>
                {tokens.map((token) => (
                    <DescriptionListItem key={token.mint}>
                        <DescriptionListTerm className="flex items-center gap-(--gaps-xs)">
                            {tokenLabel(token.symbol, null, token.mint)}
                            <SafetyBadge level={token.level} size="sm" />
                        </DescriptionListTerm>
                        <DescriptionListDetail>
                            <SafetyReasons reasons={token.reasons} />
                        </DescriptionListDetail>
                    </DescriptionListItem>
                ))}
            </DescriptionList>
        </section>
    );
}
