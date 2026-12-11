import { SafetyBadge } from "@/components/features/pay/safety-badge";
import { SafetyReasons } from "@/components/features/pay/safety-reasons";
import {
    Collapsible,
    CollapsiblePanel,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
    if (tokens.length === 0) return null;

    return (
        <Collapsible className="flex flex-col gap-(--gaps-xs)">
            <h3>
                <CollapsibleTrigger>
                    {`${PICKER_COPY.skipped} (${tokens.length})`}
                </CollapsibleTrigger>
            </h3>
            <CollapsiblePanel>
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
            </CollapsiblePanel>
        </Collapsible>
    );
}
