"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { WalletProvider } from "@/components/providers/wallet-provider";
import { CheckoutBody } from "@/components/sections/pay/checkout-body";
import { TOKEN_PARAM } from "@/lib/pay/constants";
import type { Network } from "@/lib/wallet/config";

type CheckoutFlowProps = { id: string; network: Network };

export function CheckoutFlow({ id, network }: CheckoutFlowProps) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const selection = params.get(TOKEN_PARAM);

    const select = useCallback(
        (mint: string | null) => {
            const next = new URLSearchParams(params.toString());
            if (mint) next.set(TOKEN_PARAM, mint);
            else next.delete(TOKEN_PARAM);
            const query = next.toString();
            router.replace(query ? `${pathname}?${query}` : pathname, {
                scroll: false,
            });
        },
        [params, pathname, router],
    );

    return (
        <WalletProvider network={network}>
            <CheckoutBody
                id={id}
                network={network}
                selection={selection}
                onSelect={select}
            />
        </WalletProvider>
    );
}
