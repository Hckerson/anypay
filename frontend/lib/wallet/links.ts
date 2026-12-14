import {
    PREFERRED_WALLETS,
    WALLET_LINKS,
    type PreferredWallet,
} from "@/lib/wallet/constants";

export const browseUrl = (
    wallet: PreferredWallet,
    pageUrl: string,
    origin: string,
): string =>
    `${WALLET_LINKS[wallet].browse}${encodeURIComponent(pageUrl)}?ref=${encodeURIComponent(origin)}`;

const rankOf = (name: string): number => {
    const rank = PREFERRED_WALLETS.indexOf(name as PreferredWallet);
    return rank === -1 ? PREFERRED_WALLETS.length : rank;
};

export const byPreference = <T extends { name: string }>(
    first: T,
    second: T,
): number =>
    rankOf(first.name) - rankOf(second.name) ||
    first.name.localeCompare(second.name);
