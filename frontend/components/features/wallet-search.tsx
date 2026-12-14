"use client";

import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { KeyboardEvent } from "react";
import { NdekoInput } from "@/components/ui/ndeko-input";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { WALLET_SEARCH, WALLET_SEARCH_CLEAR, WALLET_SEARCH_ICON, WALLET_SEARCH_INPUT } from "@/lib/ui/wallet-connect";
import { WALLET_DIALOG_COPY } from "@/lib/wallet/connect-copy";

type WalletSearchProps = { query: string; onQueryChange: (query: string) => void };

export function WalletSearch({ query, onQueryChange }: WalletSearchProps) {
    const clearOnEscape = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Escape" || !query) return;
        event.preventDefault();
        event.stopPropagation();
        onQueryChange("");
    };

    return (
        <div className={WALLET_SEARCH}>
            <HugeiconsIcon icon={Search01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className={WALLET_SEARCH_ICON} />
            <NdekoInput
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                onKeyDown={clearOnEscape}
                placeholder={WALLET_DIALOG_COPY.searchPlaceholder}
                aria-label={WALLET_DIALOG_COPY.searchLabel}
                className={WALLET_SEARCH_INPUT}
            />
            {query.length > 0 && (
                <button type="button" onClick={() => onQueryChange("")} aria-label={WALLET_DIALOG_COPY.clearSearch} className={WALLET_SEARCH_CLEAR}>
                    <HugeiconsIcon icon={Cancel01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="size-3.5" />
                </button>
            )}
        </div>
    );
}
