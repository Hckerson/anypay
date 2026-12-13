"use client";

import type { CSSProperties } from "react";
import { HbDonut } from "@/components/features/hb-donut";
import { PREVIEW_ANCHOR } from "@/lib/preview/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import { fmtShare } from "@/lib/preview/format";
import type { AllocationSlice } from "@/lib/types/preview";
import { HB_CARD, HB_CARD_HEAD, HB_CARD_SUB, HB_CARD_TITLE, HB_NUM } from "@/lib/ui/hb-crypto";
import { HB_LEGEND, HB_LEGEND_BTN, HB_SWATCH } from "@/lib/ui/hb-crypto-data";
import { cn } from "@/lib/utils/cn";

type PreviewAllocationCardProps = {
    slices: AllocationSlice[];
    count: number;
    selected: string | null;
    hot: number | null;
    onHot: (index: number | null) => void;
    onPick: (mint: string) => void;
};

export function PreviewAllocationCard({ slices, count, selected, hot, onHot, onPick }: PreviewAllocationCardProps) {
    return (
        <section id={PREVIEW_ANCHOR.allocation} className={HB_CARD} style={{ "--d": 1 } as CSSProperties} aria-label={DASH_COPY.allocation}>
            <div className={HB_CARD_HEAD}>
                <div>
                    <h3 className={HB_CARD_TITLE}>{DASH_COPY.allocation}</h3>
                    <p className={HB_CARD_SUB}>{DASH_COPY.allocationSub}</p>
                </div>
            </div>
            <HbDonut slices={slices} count={count} hot={hot} onHot={onHot} onPick={onPick} />
            <ul className={HB_LEGEND}>
                {slices.map((s, i) => (
                    <li key={s.key}>
                        <button
                            type="button"
                            className={HB_LEGEND_BTN}
                            aria-pressed={s.mint !== null && selected === s.mint}
                            disabled={s.mint === null}
                            onPointerEnter={() => onHot(i)}
                            onPointerLeave={() => onHot(null)}
                            onFocus={() => onHot(i)}
                            onBlur={() => onHot(null)}
                            onClick={() => s.mint && onPick(s.mint)}
                        >
                            <i className={HB_SWATCH} style={{ background: `var(--colors-identity-${s.identity})` }} />
                            <span className="truncate">{s.label}</span>
                            <em className={cn(HB_NUM, "text-muted-foreground not-italic")}>{fmtShare(s.share)}</em>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
