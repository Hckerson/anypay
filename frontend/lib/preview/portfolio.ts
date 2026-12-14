import type { PreviewResponseDto, TokenHistoryResponseDto, TokenOptionDto } from "@/lib/contract/schemas";
import { tokenLabel } from "@/lib/pay/picker";
import { ALLOCATION_SLICES, IDENTITY_COUNT } from "@/lib/preview/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import { microToNumber, scaledToNumber } from "@/lib/preview/format";
import type { AllocationSlice, Candle, HoldingRow, HoldingSort, HoldingSortKey } from "@/lib/types/preview";

const BPS_PER_PERCENT = 100;

export const toCandles = (history: TokenHistoryResponseDto | undefined): Candle[] =>
    (history?.candles ?? []).map((c) => ({
        t: c.t,
        o: scaledToNumber(c.open, history?.priceScale),
        h: scaledToNumber(c.high, history?.priceScale),
        l: scaledToNumber(c.low, history?.priceScale),
        c: scaledToNumber(c.close, history?.priceScale),
        v: microToNumber(c.volumeUsdMicro),
    }));

export const closes = (history: TokenHistoryResponseDto | undefined): number[] => toCandles(history).map((c) => c.c);

export const toRows = (
    scan: PreviewResponseDto | undefined,
    weekOf: (mint: string) => TokenHistoryResponseDto | undefined,
): HoldingRow[] => {
    const tokens = scan?.tokens ?? [];
    const total = microToNumber(scan?.totalValueUsdMicro ?? "0") || 1;
    return tokens.map((option, index) => {
        const value = microToNumber(option.valueUsdMicro);
        return {
            option,
            symbol: tokenLabel(option.symbol, option.name, option.mint),
            name: option.name ?? tokenLabel(option.symbol, null, option.mint),
            price: scaledToNumber(option.priceUsdScaled),
            change: option.change24hBps === null ? null : option.change24hBps / BPS_PER_PERCENT,
            value,
            share: (value / total) * 100,
            identity: (index % IDENTITY_COUNT) + 1,
            week: closes(weekOf(option.mint)),
        };
    });
};

export const dayChange = (rows: HoldingRow[]) => {
    const total = rows.reduce((t, r) => t + r.value, 0);
    const prev = rows.reduce((t, r) => t + (r.change === null ? r.value : r.value / (1 + r.change / 100)), 0);
    const pl = total - prev;
    return { pl, pct: prev ? (pl / prev) * 100 : 0 };
};

const units = (option: TokenOptionDto): number => Number(BigInt(option.balanceBaseUnits)) / 10 ** option.decimals;

export const balanceSeries = (rows: HoldingRow[]): number[] => {
    const charted = rows.filter((r) => r.week.length > 1);
    if (charted.length === 0) return [];
    const length = Math.min(...charted.map((r) => r.week.length));
    return Array.from({ length }, (_, i) =>
        charted.reduce((sum, r) => sum + units(r.option) * r.week[r.week.length - length + i], 0),
    );
};

export const sortRows = (rows: HoldingRow[], sort: HoldingSort): HoldingRow[] => {
    if (!sort) return rows;
    const read = (r: HoldingRow) => (sort.key === "change" ? (r.change ?? -Infinity) : r[sort.key]);
    return [...rows].sort((a, b) => (sort.desc ? read(b) - read(a) : read(a) - read(b)));
};

export const nextSort = (sort: HoldingSort, key: HoldingSortKey): HoldingSort => {
    if (!sort || sort.key !== key) return { key, desc: true };
    return sort.desc ? { key, desc: false } : null;
};

export const slices = (rows: HoldingRow[]): AllocationSlice[] => {
    const head = rows.slice(0, ALLOCATION_SLICES).map((r) => ({
        key: r.option.mint,
        label: r.symbol,
        share: r.share,
        identity: r.identity,
        mint: r.option.mint,
    }));
    const rest = rows.slice(ALLOCATION_SLICES).reduce((t, r) => t + r.share, 0);
    return rest > 0
        ? [...head, { key: "other", label: DASH_COPY.other, share: rest, identity: IDENTITY_COUNT, mint: null }]
        : head;
};

export const findToken = (rows: HoldingRow[], term: string): HoldingRow | undefined => {
    const query = term.trim().toLowerCase();
    if (!query) return undefined;
    return rows.find((r) => [r.symbol, r.name, r.option.mint].some((field) => field.toLowerCase().includes(query)));
};
