import type { CSSProperties } from "react";
import { TokenIcon } from "@/components/features/token-icon";
import { initials } from "@/lib/preview/format";
import { HB_COIN } from "@/lib/ui/hb-crypto-data";

type HbCoinProps = { symbol: string; logoUrl: string | null; identity: number };

export function HbCoin({ symbol, logoUrl, identity }: HbCoinProps) {
    const style: CSSProperties = {
        backgroundImage: `linear-gradient(135deg, var(--colors-identity-${identity}-edge), var(--colors-identity-${identity}-light))`,
        color: `var(--colors-identity-${identity})`,
    };
    return (
        <span aria-hidden className={HB_COIN} style={style}>
            {logoUrl ? <TokenIcon src={logoUrl} tone="absolute inset-0 size-full rounded-full" /> : initials(symbol)}
        </span>
    );
}
