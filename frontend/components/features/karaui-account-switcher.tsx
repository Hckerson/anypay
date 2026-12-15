"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useId, useRef, useState } from "react";
import { KarauiAccountAvatar } from "@/components/features/karaui-account-avatar";
import { KarauiAccountList } from "@/components/features/karaui-account-list";
import { useArmed } from "@/lib/hooks/use-armed";
import { useDismiss } from "@/lib/hooks/use-dismiss";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { WALLET_COPY } from "@/lib/preview/copy";
import type { WalletAccount } from "@/lib/types/preview";
import { KARAUI_ARM_MS, KARAUI_INSTANT, KARAUI_MORPH, KW_ACCOUNT_HEAD, KW_PANEL, KW_TRIGGER } from "@/lib/ui/karaui-wallet";
import { cn } from "@/lib/utils/cn";

type KarauiAccountSwitcherProps = {
    accounts: WalletAccount[];
    active: WalletAccount;
    onSelect: (account: WalletAccount) => void;
};

export function KarauiAccountSwitcher({ accounts, active, onSelect }: KarauiAccountSwitcherProps) {
    const reduce = usePrefersReducedMotion();
    const layoutId = `${useId()}-account`;
    const panelId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    const armed = useArmed(open, KARAUI_ARM_MS.account, reduce);
    useDismiss(open, close, rootRef);
    const morph = reduce ? KARAUI_INSTANT : KARAUI_MORPH;
    const names = accounts.some((a) => a.id === active.id) ? accounts : [active, ...accounts];

    return (
        <div ref={rootRef} className="min-w-0">
            <div aria-hidden className={cn(KW_ACCOUNT_HEAD, "pointer-events-none opacity-0")}>
                <KarauiAccountAvatar account={active} />
                <span className="grid">
                    {names.map((account) => (
                        <span key={account.id} className="col-start-1 row-start-1 text-sm font-medium whitespace-nowrap">
                            {account.name}
                        </span>
                    ))}
                </span>
                <HugeiconsIcon icon={ArrowDown01Icon} className="size-4" />
            </div>
            <AnimatePresence initial={false} mode="popLayout">
                {open ? null : (
                    <motion.button
                        key="trigger"
                        layoutId={layoutId}
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        aria-label={`${WALLET_COPY.open}: ${active.name}`}
                        onClick={() => setOpen(true)}
                        transition={morph}
                        style={{ borderRadius: 16 }}
                        className={cn(KW_ACCOUNT_HEAD, KW_TRIGGER)}
                    >
                        <KarauiAccountAvatar account={active} />
                        <motion.span layout="position" className="truncate text-sm font-medium text-foreground">
                            {active.name}
                        </motion.span>
                        <motion.span layout="position" className="text-muted-foreground">
                            <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={1.8} className="size-4" />
                        </motion.span>
                    </motion.button>
                )}
            </AnimatePresence>
            <AnimatePresence initial={false} mode="popLayout">
                {open ? (
                    <motion.div key="panel" id={panelId} layoutId={layoutId} transition={morph} style={{ borderRadius: 16 }} className={KW_PANEL}>
                        <button type="button" aria-expanded={open} onClick={close} className={cn(KW_ACCOUNT_HEAD, "w-full")}>
                            <KarauiAccountAvatar account={active} />
                            <motion.span layout="position" className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                {active.name}
                            </motion.span>
                            <motion.span layout="position" animate={{ rotate: 180 }} transition={morph} className="text-muted-foreground">
                                <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={1.8} className="size-4" />
                            </motion.span>
                        </button>
                        <KarauiAccountList
                            accounts={accounts}
                            activeId={active.id}
                            armed={armed}
                            reduce={reduce}
                            onSelect={(account) => {
                                onSelect(account);
                                close();
                            }}
                        />
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}
