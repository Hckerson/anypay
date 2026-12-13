"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import { KarauiAccountAvatar } from "@/components/features/karaui-account-avatar";
import { KarauiCopyButton } from "@/components/features/karaui-copy-button";
import { WALLET_COPY } from "@/lib/preview/copy";
import type { WalletAccount } from "@/lib/types/preview";
import { KARAUI_ITEM, KARAUI_LIST, KW_LIST, KW_OPTION, KW_OPTION_ROW, KW_OPTION_ROW_STATE } from "@/lib/ui/karaui-wallet";
import { cn } from "@/lib/utils/cn";

type KarauiAccountListProps = {
    accounts: WalletAccount[];
    activeId: string | undefined;
    armed: boolean;
    reduce: boolean;
    onSelect: (account: WalletAccount) => void;
};

const truncate = (address: string) => (address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address);

export function KarauiAccountList({ accounts, activeId, armed, reduce, onSelect }: KarauiAccountListProps) {
    return (
        <motion.ul
            initial="hidden"
            animate="show"
            variants={reduce ? undefined : KARAUI_LIST}
            aria-label={WALLET_COPY.recent}
            className={cn(KW_LIST, !armed && "pointer-events-none")}
        >
            {accounts.map((account) => {
                const selected = account.id === activeId;
                return (
                    <motion.li
                        key={account.id}
                        variants={reduce ? undefined : KARAUI_ITEM}
                        className={cn(KW_OPTION_ROW, selected ? KW_OPTION_ROW_STATE.selected : cn(KW_OPTION_ROW_STATE.idle, armed && KW_OPTION_ROW_STATE.armed))}
                    >
                        <button type="button" aria-current={selected ? "true" : undefined} onClick={() => onSelect(account)} className={KW_OPTION}>
                            <KarauiAccountAvatar account={account} />
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate font-medium">{account.name}</span>
                                <span className="truncate font-mono text-caption text-muted-foreground">{truncate(account.address)}</span>
                            </span>
                            {selected ? <HugeiconsIcon icon={Tick02Icon} strokeWidth={1.8} className="size-4 shrink-0 text-foreground" aria-hidden /> : null}
                        </button>
                        <KarauiCopyButton value={account.address} />
                    </motion.li>
                );
            })}
        </motion.ul>
    );
}
