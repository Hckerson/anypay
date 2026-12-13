import { useState } from "react";
import type { HistoryRange, PreviewResponseDto, TokenHistoryResponseDto } from "@/lib/contract/schemas";
import { useTokenHistories } from "@/lib/hooks/use-token-history";
import { announce } from "@/lib/announce";
import { DEFAULT_RANGE, PREVIEW_ANCHOR, SPARK_COUNT, SPARK_RANGE, TICKER_REFERENCE_MINTS } from "@/lib/preview/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import { scaledToNumber } from "@/lib/preview/format";
import { balanceSeries, closes, dayChange, findToken, nextSort, slices, sortRows, toRows } from "@/lib/preview/portfolio";
import type { HoldingSort, HoldingSortKey, PreviewSeed, TickerItem } from "@/lib/types/preview";

const BPS_PER_PERCENT = 100;

export const usePreviewDashboard = (scan: PreviewResponseDto | undefined, seed: PreviewSeed | null) => {
    const [sort, setSort] = useState<HoldingSort>(null);
    const [picked, setPicked] = useState<string | null>(null);
    const [masked, setMasked] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [hot, setHot] = useState<number | null>(null);
    const [nav, setNav] = useState<string>(PREVIEW_ANCHOR.balance);
    const [range, setRange] = useState<HistoryRange>(DEFAULT_RANGE);

    const tokens = scan?.tokens ?? [];
    const sparkMints = tokens.slice(0, SPARK_COUNT).map((t) => t.mint);
    const held = new Set(tokens.map((t) => t.mint));
    const references = TICKER_REFERENCE_MINTS.filter((t) => !held.has(t.mint));
    const weeks = useTokenHistories(sparkMints, SPARK_RANGE, seed);
    const refs = useTokenHistories(references.map((t) => t.mint), SPARK_RANGE, seed);

    const byMint = new Map<string, TokenHistoryResponseDto>();
    for (const q of [...weeks, ...refs]) if (q.data) byMint.set(q.data.mint, q.data);

    const rows = toRows(scan, (mint) => byMint.get(mint));
    const asset = rows.find((r) => r.option.mint === picked) ?? rows[0] ?? null;

    const ticker: TickerItem[] = [
        ...rows.map((r) => ({ key: r.option.mint, symbol: r.symbol, price: r.price, change: r.change, series: r.week })),
        ...references.flatMap((t) => {
            const h = byMint.get(t.mint);
            if (!h || h.priceUsdScaled === null) return [];
            const change = h.change24hBps === null ? null : h.change24hBps / BPS_PER_PERCENT;
            return [{ key: t.mint, symbol: t.symbol, price: scaledToNumber(h.priceUsdScaled, h.priceScale), change, series: closes(h) }];
        }),
    ];

    const pickAsset = (mint: string) => {
        setPicked(mint);
        setDetailOpen(true);
    };
    const find = (term: string) => {
        const match = findToken(rows, term);
        if (!match) return announce(DASH_COPY.noMatch(term));
        setPicked(match.option.mint);
        announce(DASH_COPY.matched(match.symbol));
        document.getElementById(PREVIEW_ANCHOR.chart)?.scrollIntoView({ block: "nearest" });
    };

    return {
        rows,
        sorted: sortRows(rows, sort),
        sort,
        toggleSort: (key: HoldingSortKey) => setSort((s) => nextSort(s, key)),
        asset,
        pickAsset,
        detailOpen,
        closeDetail: () => setDetailOpen(false),
        find,
        masked,
        toggleMask: () => setMasked((m) => !m),
        hot,
        setHot,
        nav,
        setNav,
        range,
        pickRange: setRange,
        ticker,
        series: balanceSeries(rows),
        seriesCount: Math.min(rows.length, SPARK_COUNT),
        day: dayChange(rows),
        slices: slices(rows),
    };
};
