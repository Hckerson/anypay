"use client";

import { useState, type CSSProperties, type HTMLAttributes } from "react";
import { TransactionRow } from "@/components/features/transaction-row";
import { useCopiedId } from "@/lib/hooks/use-copied-id";
import type { AccentRole, SurfaceRole, TransactionGroup, TransactionItem, TransactionLabels } from "@/lib/types";
import { TRX_DAY, TRX_NET, TRX_ROOT, trxVars } from "@/lib/ui/transaction-list";
import { cn } from "@/lib/utils/cn";

const DEFAULT_MAX_HEIGHT = 360;

type TransactionListProps = Omit<HTMLAttributes<HTMLDivElement>, "onCopy"> & {
    groups: TransactionGroup[];
    labels: TransactionLabels;
    maxHeight?: number;
    surface?: SurfaceRole;
    accent?: AccentRole;
    defaultExpanded?: string;
    onCopy?: (transaction: TransactionItem) => void;
};

export function TransactionList({
    groups,
    labels,
    maxHeight = DEFAULT_MAX_HEIGHT,
    surface = "background-alt",
    accent = "primary",
    defaultExpanded,
    onCopy,
    className,
    style,
    ...rest
}: TransactionListProps) {
    const [openId, setOpenId] = useState<string | null>(defaultExpanded ?? null);
    const { copiedId, copy } = useCopiedId();
    const order = groups.flatMap((group) => group.items.map((item) => item.id));

    const copyItem = async (item: TransactionItem) => {
        if (await copy(item.id, item.reference ?? item.id)) onCopy?.(item);
    };

    return (
        <div className={cn(TRX_ROOT, className)} style={{ maxHeight, ...trxVars(surface, accent), ...style } as CSSProperties} {...rest}>
            <span className="sr-only" role="status" aria-live="polite">
                {copiedId ? labels.announceCopied : ""}
            </span>
            {groups.map((group) => (
                <section key={group.day} className="m-0 list-none p-0" aria-label={group.day}>
                    <h3 className={TRX_DAY}>
                        <span>{group.day}</span>
                        {group.net ? <span className={TRX_NET}>{group.net}</span> : null}
                    </h3>
                    <ul className="m-0 list-none py-0.5">
                        {group.items.map((item) => (
                            <TransactionRow
                                key={item.id}
                                item={item}
                                index={order.indexOf(item.id)}
                                open={openId === item.id}
                                copied={copiedId === item.id}
                                labels={labels}
                                onToggle={() => setOpenId(openId === item.id ? null : item.id)}
                                onCopy={() => copyItem(item)}
                            />
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
