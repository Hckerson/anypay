import { sparkPath } from "@/lib/preview/chart";
import { DASH_COPY } from "@/lib/preview/copy";
import { fmtPercent, fmtPrice } from "@/lib/preview/format";
import type { TickerItem } from "@/lib/types/preview";
import { HB_DIR, HB_NUM, HB_TICK, HB_TICK_ITEM, HB_TICK_TRACK } from "@/lib/ui/hb-crypto";
import { cn } from "@/lib/utils/cn";

type HbTickerProps = { items: TickerItem[] };

const COPIES = [0, 1] as const;

export function HbTicker({ items }: HbTickerProps) {
    if (items.length === 0) return null;
    return (
        <div className={cn(HB_TICK, "group/tick")} role="region" aria-label={DASH_COPY.tickerLabel} tabIndex={0}>
            <div className={HB_TICK_TRACK}>
                {COPIES.map((copy) => (
                    <div className="flex flex-none" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                        {items.map((t) => {
                            const dir = (t.change ?? 0) >= 0 ? "up" : "down";
                            return (
                                <div className={HB_TICK_ITEM} key={t.key}>
                                    <b className="font-semibold tracking-wide">{t.symbol}</b>
                                    <span className={cn(HB_NUM, "text-text-secondary")}>{fmtPrice(t.price)}</span>
                                    <em className={cn(HB_NUM, "font-semibold not-italic", HB_DIR[dir])}>
                                        {t.change === null ? "–" : `${t.change >= 0 ? "+" : "-"}${fmtPercent(t.change)}`}
                                    </em>
                                    <svg className={cn("h-4 w-11", HB_DIR[dir])} viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden>
                                        <path
                                            d={sparkPath(t.series, 100, 30, 4)}
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.4"
                                            vectorEffect="non-scaling-stroke"
                                        />
                                    </svg>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}
