"use client";

import { Clock01Icon, Search01Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import { shortAddress } from "@/lib/address";
import { PREVIEW_COPY, PREVIEW_SAMPLE_ADDRESS } from "@/lib/pay/picker-constants";
import { WALLET_COPY } from "@/lib/preview/copy";
import { KARAUI_ITEM, KARAUI_LIST, KW_EMPTY, KW_RECENT, KW_SEARCH_LIST } from "@/lib/ui/karaui-wallet";
import { cn } from "@/lib/utils/cn";

type KarauiSearchResultsProps = {
    recent: readonly string[];
    query: string;
    armed: boolean;
    reduce: boolean;
    onPick: (address: string) => void;
};

export function KarauiSearchResults({ recent, query, armed, reduce, onPick }: KarauiSearchResultsProps) {
    const q = query.trim().toLowerCase();
    const filtered = q ? recent.filter((r) => r.toLowerCase().includes(q)) : recent;
    const showSample = !q && !recent.includes(PREVIEW_SAMPLE_ADDRESS);
    const row = cn(KW_RECENT, armed && "hover:bg-muted hover:text-foreground");
    if (filtered.length === 0 && !showSample) {
        return (
            <motion.div layout="position" className={KW_EMPTY}>
                <HugeiconsIcon icon={Search01Icon} strokeWidth={1.8} className="size-5 text-muted-foreground" aria-hidden />
                <p className="text-sm text-muted-foreground">{q ? WALLET_COPY.noMatches : WALLET_COPY.noRecent}</p>
            </motion.div>
        );
    }
    return (
        <motion.ul
            initial="hidden"
            animate="show"
            variants={reduce ? undefined : KARAUI_LIST}
            aria-label={WALLET_COPY.recent}
            className={cn(KW_SEARCH_LIST, !armed && "pointer-events-none")}
        >
            {showSample ? (
                <motion.li layout="position" variants={reduce ? undefined : KARAUI_ITEM}>
                    <button type="button" onClick={() => onPick(PREVIEW_SAMPLE_ADDRESS)} className={row}>
                        <HugeiconsIcon icon={Wallet01Icon} strokeWidth={1.8} className="size-4 shrink-0" aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{PREVIEW_COPY.sample}</span>
                        <span className="font-mono text-caption">{shortAddress(PREVIEW_SAMPLE_ADDRESS)}</span>
                    </button>
                </motion.li>
            ) : null}
            {filtered.map((address) => (
                <motion.li key={address} layout="position" variants={reduce ? undefined : KARAUI_ITEM}>
                    <button type="button" onClick={() => onPick(address)} className={row}>
                        <HugeiconsIcon icon={Clock01Icon} strokeWidth={1.8} className="size-4 shrink-0" aria-hidden />
                        <span className="min-w-0 flex-1 truncate font-mono">{address}</span>
                    </button>
                </motion.li>
            ))}
        </motion.ul>
    );
}
