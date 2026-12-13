import { SITE_URL, payRoute } from "@/lib/constants";
import { PREFERRED_WALLETS, WALLET_COPY, WALLET_LINKS } from "@/lib/wallet/constants";
import type { StoreLink } from "@/lib/types";

export const HANDOFF_STORES: StoreLink[] = PREFERRED_WALLETS.map((name) => ({
    label: WALLET_COPY.get(name),
    href: WALLET_LINKS[name].download,
}));

export const checkoutUrl = (id: string) => new URL(payRoute(id), SITE_URL).toString();
