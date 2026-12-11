import { useId } from "react";
import { Amount } from "@/components/common/amount";
import { TokenLogo } from "@/components/common/token-logo";
import { Badge } from "@/components/ui/badge";
import type { ExcludedTokenDto } from "@/lib/contract/schemas";
import { PICKER_COPY } from "@/lib/pay/picker-constants";
import { tokenLabel } from "@/lib/pay/picker";

type ExcludedTokenListProps = { tokens: ExcludedTokenDto[] };

export function ExcludedTokenList({ tokens }: ExcludedTokenListProps) {
    const titleId = useId();
    if (tokens.length === 0) return null;

    return (
        <section
            aria-labelledby={titleId}
            className="flex flex-col gap-(--gaps-sm)"
        >
            <h3 id={titleId} className="text-label text-text-secondary">
                {PICKER_COPY.excluded}
            </h3>
            <ul className="flex flex-col gap-(--gaps-xs)">
                {tokens.map((token) => {
                    const label = tokenLabel(
                        token.symbol,
                        token.name,
                        token.mint,
                    );
                    return (
                        <li
                            key={token.mint}
                            className="min-h-touch-min bg-background-muted flex flex-wrap items-center gap-x-(--gaps-md) gap-y-(--gaps-xs) rounded-lg px-(--paddings-md) py-(--paddings-sm)"
                        >
                            <span className="flex min-w-0 flex-1 items-center gap-(--gaps-sm)">
                                <TokenLogo
                                    symbol={label}
                                    size="sm"
                                    decorative
                                />
                                <span className="text-text truncate text-sm">
                                    {label}
                                </span>
                                <Badge variant="neutral" size="sm">
                                    {token.reasonText}
                                </Badge>
                            </span>
                            <Amount
                                value={token.balanceBaseUnits}
                                kind="token"
                                decimals={token.decimals}
                                symbol={token.symbol ?? undefined}
                                size="sm"
                                className="text-text-secondary"
                            />
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
