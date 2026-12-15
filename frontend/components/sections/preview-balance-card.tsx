"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useId } from "react";
import { HbChangePill } from "@/components/features/hb-change-pill";
import { HbStat } from "@/components/features/hb-stat";
import { sparkPath } from "@/lib/preview/chart";
import { MASK, MASK_SHORT, PREVIEW_ANCHOR } from "@/lib/preview/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import { fmtMoney, fmtSignedPercent, splitMoney } from "@/lib/preview/format";
import { HB_CARD, HB_DIR, HB_MASK, HB_NUM } from "@/lib/ui/hb-crypto";
import { HB_ACT, HB_ACT_DONE, HB_ACT_ICON, HB_ACTS, HB_BAL, HB_BAL_ROW, HB_BIG, HB_BIG_CENTS, HB_BSPARK, HB_EYEBROW, HB_STATS } from "@/lib/ui/hb-crypto-data";
import { HB_ICON, HB_STROKE } from "@/lib/ui/hb-crypto-icons";
import { cn } from "@/lib/utils/cn";

type PreviewBalanceCardProps = {
    total: number;
    day: { pl: number; pct: number };
    series: number[];
    seriesCount: number;
    unpriced: number;
    scanned: string;
    source: string;
    masked: boolean;
    canCheckAll: boolean;
    onCheckAll: () => void;
    onTryPlan: () => void;
    onShare: () => void;
};

export function PreviewBalanceCard({ total, day, series, seriesCount, unpriced, scanned, source, masked, canCheckAll, onCheckAll, onTryPlan, onShare }: PreviewBalanceCardProps) {
    const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
    const { whole, cents } = splitMoney(total);
    const weekAgo = series[0] ?? 0;
    const end = series[series.length - 1] ?? 0;
    const week = weekAgo ? ((end - weekAgo) / weekAgo) * 100 : null;
    const line = sparkPath(series, 100, 40, 4);
    return (
        <section id={PREVIEW_ANCHOR.balance} className={cn(HB_CARD, "overflow-hidden")} aria-label={DASH_COPY.balance}>
            <div className={HB_BAL}>
                <div className="min-w-0">
                    <div className={HB_EYEBROW}>{DASH_COPY.balance}</div>
                    <p className={cn(HB_BIG, HB_NUM)}>
                        {masked ? (
                            <span className={HB_MASK}>${MASK}</span>
                        ) : (
                            <>
                                {whole}
                                <small className={HB_BIG_CENTS}>.{cents}</small>
                            </>
                        )}
                    </p>
                    <div className={HB_BAL_ROW}>
                        <HbChangePill value={day.pct} />
                        <span className={cn(HB_NUM, HB_DIR[day.pl >= 0 ? "up" : "down"])}>
                            {day.pl >= 0 ? "+" : ""}
                            {masked ? MASK_SHORT : fmtMoney(day.pl)}
                        </span>
                        <span>{DASH_COPY.today}</span>
                    </div>
                </div>
                <div className={HB_ACTS}>
                    {canCheckAll ? (
                        <button type="button" className={HB_ACT} onClick={onCheckAll}>
                            <HugeiconsIcon icon={HB_ICON.shield} strokeWidth={HB_STROKE} className={HB_ACT_ICON} aria-hidden />
                            {DASH_COPY.actions.checkAll}
                        </button>
                    ) : (
                        <p className={cn(HB_ACT_DONE, "m-0")}>
                            <HugeiconsIcon icon={HB_ICON.shield} strokeWidth={HB_STROKE} className={HB_ACT_ICON} aria-hidden />
                            {DASH_COPY.allChecked}
                        </p>
                    )}
                    <button type="button" className={HB_ACT} onClick={onTryPlan}>
                        <HugeiconsIcon icon={HB_ICON.send} strokeWidth={HB_STROKE} className={HB_ACT_ICON} aria-hidden />
                        {DASH_COPY.actions.tryPlan}
                    </button>
                    <button type="button" className={HB_ACT} onClick={onShare}>
                        <HugeiconsIcon icon={HB_ICON.share} strokeWidth={HB_STROKE} className={HB_ACT_ICON} aria-hidden />
                        {DASH_COPY.actions.share}
                    </button>
                </div>
            </div>
            <div className={HB_STATS}>
                <HbStat label={DASH_COPY.week} tone={week === null ? undefined : HB_DIR[week >= 0 ? "up" : "down"]} title={DASH_COPY.weekNote(seriesCount)}>
                    {week === null ? "–" : fmtSignedPercent(week)}
                </HbStat>
                <HbStat label={DASH_COPY.unpriced}>{unpriced}</HbStat>
                <HbStat label={DASH_COPY.scanned} title={source}>
                    {scanned}
                </HbStat>
            </div>
            {line ? (
                <svg className={HB_BSPARK} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
                    <defs>
                        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor="currentColor" stopOpacity=".28" />
                            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    <path d={`${line}L100 40L0 40Z`} fill={`url(#${uid}b)`} />
                    <path d={line} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
                </svg>
            ) : null}
        </section>
    );
}
