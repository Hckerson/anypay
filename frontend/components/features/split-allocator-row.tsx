import { fillSplit } from "@/lib/pay/split";
import type { SplitItem, SplitLabels } from "@/lib/types";
import { SPLIT_FIELD, SPLIT_GIVE, SPLIT_INPUT } from "@/lib/ui/split-allocator";

type SplitAllocatorRowProps = {
    item: SplitItem;
    inputId: string;
    statusId: string;
    share: number;
    shown: string;
    remaining: number;
    zero: boolean;
    prefix: string;
    suffix: string;
    labels: SplitLabels;
    fmt: (n: number) => string;
    readOnly: boolean;
    onChange: (text: string) => void;
    onBlur: () => void;
    onGive: () => void;
};

export function SplitAllocatorRow({ item, inputId, statusId, share, shown, remaining, zero, prefix, suffix, labels, fmt, readOnly, onChange, onBlur, onGive }: SplitAllocatorRowProps) {
    const canTake = remaining < 0 && share >= -remaining;
    const hint = fillSplit(remaining > 0 ? labels.giveRestLabel : labels.takeOverLabel, { amount: fmt(Math.abs(remaining)), label: item.label });
    return (
        <li className="flex items-center gap-2">
            <label htmlFor={inputId} className="min-w-0 flex-1 truncate text-base">
                {item.label}
            </label>
            {!readOnly && (remaining > 0 || canTake) ? (
                <button type="button" aria-label={hint} title={hint} className={SPLIT_GIVE} onClick={onGive}>
                    {remaining > 0 ? "+" : "−"}
                    {fmt(Math.abs(remaining))}
                </button>
            ) : null}
            <div data-warning={zero ? "" : undefined} className={SPLIT_FIELD}>
                {prefix ? (
                    <span aria-hidden className="ps-3 text-base text-muted-foreground">
                        {prefix}
                    </span>
                ) : null}
                <input
                    id={inputId}
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0"
                    value={shown}
                    readOnly={readOnly}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                    aria-invalid={remaining < 0 || undefined}
                    aria-describedby={statusId}
                    className={SPLIT_INPUT}
                />
                {suffix ? (
                    <span aria-hidden className="pe-3 text-base text-muted-foreground">
                        {suffix}
                    </span>
                ) : null}
            </div>
        </li>
    );
}
