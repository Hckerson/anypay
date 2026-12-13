import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { CSSProperties } from "react";
import { glyphOf } from "@/lib/pay/progress";
import type { TransactionItem, TransactionLabels } from "@/lib/types";
import {
    TRX_AMOUNT,
    TRX_CHIP,
    TRX_COPY,
    TRX_DETAIL,
    TRX_DRAWER,
    TRX_ITEM,
    TRX_LABEL,
    TRX_REF,
    TRX_ROW,
    TRX_SUB,
    TRX_TILE,
} from "@/lib/ui/transaction-list";
import { identityTile } from "@/lib/ui/identity";
import { cn } from "@/lib/utils/cn";

type TransactionRowProps = {
    item: TransactionItem;
    index: number;
    open: boolean;
    copied: boolean;
    labels: TransactionLabels;
    onToggle: () => void;
    onCopy: () => void;
};

export function TransactionRow({ item, index, open, copied, labels, onToggle, onCopy }: TransactionRowProps) {
    const drawerId = `trx-drawer-${item.id}`;
    return (
        <li className={TRX_ITEM} data-open={open} style={{ "--trx-i": index } as CSSProperties}>
            <button type="button" className={TRX_ROW} aria-expanded={open} aria-controls={drawerId} onClick={onToggle}>
                <span className={cn(TRX_TILE, identityTile(item.merchant))} aria-hidden="true">
                    {glyphOf(item.merchant)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex min-w-0 items-center gap-1.5 font-medium">
                        <span className="truncate">{item.merchant}</span>
                        {item.pending ? <span className={TRX_CHIP}>{labels.pending}</span> : null}
                    </span>
                    <span className={TRX_SUB}>{`${item.category} · ${item.time}`}</span>
                </span>
                {item.amount ? (
                    <span className={TRX_AMOUNT} data-income={item.income ?? false}>
                        {item.amount}
                    </span>
                ) : null}
            </button>
            <div className={TRX_DRAWER} id={drawerId} role="region" aria-label={labels.details(item.merchant)} inert={!open}>
                <div className="min-h-0 overflow-hidden">
                    <div className={TRX_DETAIL}>
                        <span className="flex min-w-0 flex-col">
                            <span className={TRX_LABEL}>{labels.reference}</span>
                            <span className={TRX_REF}>{item.reference ?? item.id}</span>
                        </span>
                        {item.account ? (
                            <span className="flex min-w-0 flex-col">
                                <span className={TRX_LABEL}>{labels.account}</span>
                                <span className={TRX_REF}>{item.account}</span>
                            </span>
                        ) : null}
                        <button type="button" className={TRX_COPY} data-copied={copied} onClick={onCopy}>
                            <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} strokeWidth={copied ? 1.8 : 1.4} aria-hidden />
                            {copied ? labels.copied : labels.copy}
                        </button>
                    </div>
                </div>
            </div>
        </li>
    );
}
