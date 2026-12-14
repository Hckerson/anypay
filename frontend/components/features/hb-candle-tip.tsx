import { DASH_COPY } from "@/lib/preview/copy";
import { fmtPrice, tipLabel } from "@/lib/preview/format";
import { CHART_TIP_FLIP } from "@/lib/preview/constants";
import type { Candle } from "@/lib/types/preview";
import { HB_DIR, HB_NUM } from "@/lib/ui/hb-crypto";
import { HB_CROSS, HB_TIP, HB_TIP_DATE } from "@/lib/ui/hb-crypto-data";
import { cn } from "@/lib/utils/cn";

type HbCandleTipProps = { candle: Candle; index: number; slot: number; range: string };

export function HbCandleTip({ candle, index, slot, range }: HbCandleTipProps) {
    const left = `${(index * slot + slot / 2).toFixed(2)}%`;
    const flip = index * slot > CHART_TIP_FLIP;
    return (
        <>
            <div className={HB_CROSS} style={{ left }} />
            <div className={cn(HB_TIP, HB_NUM, flip ? "-translate-x-[calc(100%+--spacing(3))]" : "translate-x-3")} style={{ left }}>
                <div className={HB_TIP_DATE}>{tipLabel(range, candle.t)}</div>
                <span className="text-muted-foreground">{DASH_COPY.open}</span>
                <b className="text-end font-semibold">{fmtPrice(candle.o)}</b>
                <span className="text-muted-foreground">{DASH_COPY.high}</span>
                <b className="text-end font-semibold">{fmtPrice(candle.h)}</b>
                <span className="text-muted-foreground">{DASH_COPY.low}</span>
                <b className="text-end font-semibold">{fmtPrice(candle.l)}</b>
                <span className="text-muted-foreground">{DASH_COPY.close}</span>
                <b className={cn("text-end font-semibold", HB_DIR[candle.c >= candle.o ? "up" : "down"])}>{fmtPrice(candle.c)}</b>
            </div>
        </>
    );
}
