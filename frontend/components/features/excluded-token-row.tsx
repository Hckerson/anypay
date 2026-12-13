import { MethodMeta } from "@/components/features/method-meta";
import { TokenIcon } from "@/components/features/token-icon";
import type { ExcludedTokenDto } from "@/lib/contract/schemas";
import { formatToken } from "@/lib/money";
import { TOKEN_CHOICE_COPY } from "@/lib/pay/checkout-copy";
import { tokenLabel } from "@/lib/pay/picker";
import { METHOD_CARD, METHOD_CARD_STATE, METHOD_NAME, METHOD_TRIGGER } from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

type ExcludedTokenRowProps = { token: ExcludedTokenDto };

export function ExcludedTokenRow({ token }: ExcludedTokenRowProps) {
    const held = formatToken(token.balanceBaseUnits, token.decimals, token.symbol);

    return (
        <li className={cn(METHOD_CARD, METHOD_CARD_STATE.static)}>
            <div className={cn(METHOD_TRIGGER, "cursor-default")}>
                <TokenIcon src={null} />
                <span className="block min-w-0 flex-1">
                    <span className={cn("block", METHOD_NAME)}>{tokenLabel(token.symbol, token.name, token.mint)}</span>
                    <MethodMeta
                        items={[
                            { key: "held", node: TOKEN_CHOICE_COPY.held(held) },
                            { key: "reason", node: token.reasonText },
                        ]}
                    />
                </span>
            </div>
        </li>
    );
}
