import type { KeyboardEvent, PointerEvent } from "react";
import { useState } from "react";
import type { HistoryRange } from "@/lib/contract/schemas";
import { useTokenHistory } from "@/lib/hooks/use-token-history";
import { candleFrame } from "@/lib/preview/chart";
import { toCandles } from "@/lib/preview/portfolio";
import type { PreviewSeed } from "@/lib/types/preview";

export const useCandleChart = (mint: string | null, range: HistoryRange, last: number | null, seed: PreviewSeed | null) => {
    const history = useTokenHistory(mint, range, seed);
    const [hover, setHover] = useState<number | null>(null);
    const current = history.data?.mint === mint && history.data?.range === range ? history.data : undefined;
    const candles = toCandles(current);
    const frame = candleFrame(candles, last);
    const n = candles.length;

    const moveTo = (event: PointerEvent<HTMLDivElement>) => {
        if (n === 0) return;
        const box = event.currentTarget.getBoundingClientRect();
        setHover(Math.max(0, Math.min(n - 1, Math.floor(((event.clientX - box.left) / box.width) * n))));
    };
    const keyMove = (event: KeyboardEvent<HTMLDivElement>) => {
        if (n === 0) return;
        if (event.key === "ArrowRight") setHover((h) => Math.min(n - 1, (h ?? -1) + 1));
        else if (event.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? n) - 1));
        else if (event.key === "Escape") setHover(null);
        else return;
        event.preventDefault();
    };

    return {
        candles,
        frame,
        hover: hover !== null && hover < n ? hover : null,
        clear: () => setHover(null),
        moveTo,
        keyMove,
        pending: history.isPending && !current,
        failed: history.isError && !current,
        retry: () => history.refetch(),
    };
};
