import { DASH_COPY } from "@/lib/preview/copy";
import { fmtShare } from "@/lib/preview/format";
import type { AllocationSlice } from "@/lib/types/preview";
import { HB_NUM } from "@/lib/ui/hb-crypto";
import { HB_DONUT, HB_DONUT_CENTER, HB_DONUT_LABEL, HB_DONUT_SEG, HB_DONUT_VALUE } from "@/lib/ui/hb-crypto-data";
import { cn } from "@/lib/utils/cn";

type HbDonutProps = {
    slices: AllocationSlice[];
    count: number;
    hot: number | null;
    onHot: (index: number | null) => void;
    onPick: (mint: string) => void;
};

const R = 15.9155;

export function HbDonut({ slices, count, hot, onHot, onPick }: HbDonutProps) {
    const arcs = slices.map((s, i) => ({
        len: Math.max(s.share - 1.4, 0.4),
        offset: slices.slice(0, i).reduce((t, x) => t + x.share, 0) + 0.7,
    }));
    const label = `${DASH_COPY.allocationImg}: ${slices.map((s) => `${s.label} ${fmtShare(s.share)}`).join(", ")}`;
    return (
        <div className={HB_DONUT}>
            <svg viewBox="0 0 42 42" role="img" aria-label={label} className="size-full -rotate-90">
                <circle cx="21" cy="21" r={R} className="fill-none stroke-foreground/5 stroke-[4.2]" />
                {arcs.map((a, i) => (
                    <circle
                        key={slices[i].key}
                        className={HB_DONUT_SEG}
                        cx="21"
                        cy="21"
                        r={R}
                        pathLength={100}
                        data-hot={hot === i}
                        data-dim={hot !== null && hot !== i}
                        style={{
                            stroke: `var(--colors-identity-${slices[i].identity})`,
                            strokeDasharray: `${a.len.toFixed(2)} ${(100 - a.len).toFixed(2)}`,
                            strokeDashoffset: -Number(a.offset.toFixed(2)),
                        }}
                        onPointerEnter={() => onHot(i)}
                        onPointerLeave={() => onHot(null)}
                        onClick={() => {
                            const mint = slices[i].mint;
                            if (mint) onPick(mint);
                        }}
                    />
                ))}
            </svg>
            <div className={HB_DONUT_CENTER} aria-hidden>
                <strong className={cn(HB_DONUT_VALUE, HB_NUM)}>{hot === null ? `${count}` : fmtShare(slices[hot]?.share ?? 0)}</strong>
                <span className={HB_DONUT_LABEL}>{hot === null ? DASH_COPY.held : slices[hot]?.label}</span>
            </div>
        </div>
    );
}
