import { Alert02Icon, AlertDiamondIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { BlastRadiusChip } from "@/components/features/blast-radius-chip";
import { fillSplit } from "@/lib/pay/split";
import type { SplitItem, SplitLabels } from "@/lib/types";
import { FIX_BUTTON, FIX_BUTTON_ERROR, SPLIT_STATUS_TONE, type SplitStatusTone } from "@/lib/ui/split-allocator";
import { cn } from "@/lib/utils/cn";

const STATUS_ICON = { error: AlertDiamondIcon, warn: Alert02Icon, done: Tick02Icon } as const;

const CHIP = { error: "failed", warn: "warning", done: "passed" } as const;

type SplitAllocatorStatusProps = {
    id: string;
    remaining: number;
    total: number;
    zeros: SplitItem[];
    locale?: string;
    labels: SplitLabels;
    fmt: (n: number) => string;
    onScale: () => void;
    onEven: () => void;
    readOnly?: boolean;
};

export function SplitAllocatorStatus({ id, remaining, total, zeros, locale, labels, fmt, onScale, onEven, readOnly = false }: SplitAllocatorStatusProps) {
    const tone: SplitStatusTone = remaining > 0 ? "warn" : remaining < 0 ? "error" : "done";
    const text =
        tone === "warn"
            ? fillSplit(labels.remainingText, { amount: fmt(remaining) })
            : tone === "error"
              ? fillSplit(labels.overText, { amount: fmt(-remaining) })
              : fillSplit(labels.doneText, { total: fmt(total) });
    const names = new Intl.ListFormat(locale, { type: "conjunction" }).format(zeros.map((z) => z.label));
    return (
        <div id={id} aria-live="polite" className="grid gap-1 text-caption">
            <p className={cn("m-0 flex gap-1.5", SPLIT_STATUS_TONE[tone])}>
                <span className="flex h-6 shrink-0 items-center">
                    <HugeiconsIcon icon={STATUS_ICON[tone]} strokeWidth={1.8} aria-hidden className="size-3.5" />
                </span>
                <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                    <BlastRadiusChip tone={CHIP[tone]} label={text} />
                    {remaining < 0 && !readOnly ? (
                        <button type="button" className={cn(FIX_BUTTON, FIX_BUTTON_ERROR)} onClick={onScale}>
                            {labels.scaleLabel}
                        </button>
                    ) : null}
                </span>
            </p>
            {zeros.length > 0 ? (
                <p className="m-0 flex gap-1.5 text-warning">
                    <span className="flex h-6 shrink-0 items-center">
                        <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} aria-hidden className="size-3.5" />
                    </span>
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                        <span className="py-1">{fillSplit(labels.zeroText, { labels: names })}</span>
                        {remaining === 0 && !readOnly ? (
                            <button type="button" className={FIX_BUTTON} onClick={onEven}>
                                {labels.evenLabel}
                            </button>
                        ) : null}
                    </span>
                </p>
            ) : null}
        </div>
    );
}
