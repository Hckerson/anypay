import type { HistoryRange } from "@/lib/contract/schemas";

export const ADDRESS_PARAM = "address";

export const PREVIEW_PLAN_AMOUNT_ID = "preview-plan-amount";

export const PREVIEW_ANCHOR = {
    balance: "preview-balance",
    allocation: "preview-allocation",
    chart: "preview-chart",
    activity: "preview-activity",
    holdings: "preview-holdings",
    plan: "preview-plan",
} as const;

export const HISTORY_RANGES: readonly HistoryRange[] = ["24H", "7D", "30D", "1Y"];

export const DEFAULT_RANGE: HistoryRange = "7D";

export const ESTIMATED_VOLUME_RANGES: ReadonlySet<HistoryRange> = new Set<HistoryRange>(["24H", "7D"]);

export const SPARK_RANGE: HistoryRange = "7D";

export const RANGE_LABEL: Record<HistoryRange, string> = {
    "24H": "30m candles",
    "7D": "4h candles",
    "30D": "Daily candles",
    "1Y": "Weekly candles",
};

export const RANGE_NAME: Record<HistoryRange, string> = {
    "24H": "24 hours",
    "7D": "7 days",
    "30D": "30 days",
    "1Y": "1 year",
};

export const SPARK_COUNT = 10;

export const ALLOCATION_SLICES = 7;

export const IDENTITY_COUNT = 8;

export const RECENT_ADDRESS_KEY = "anypay-preview-recent";

export const RECENT_ADDRESS_MAX = 6;

export const HISTORY_STALE_MS = 60_000;

export const TICKER_REFERENCE_MINTS: readonly { mint: string; symbol: string }[] = [
    { mint: "So11111111111111111111111111111111111111112", symbol: "SOL" },
    { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", symbol: "USDC" },
    { mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", symbol: "JUP" },
    { mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", symbol: "BONK" },
];

export const CHART_Y_TICKS = 5;

export const CHART_X_TICKS = 5;

export const CHART_TIP_FLIP = 62;

export const MASK = "••••••";

export const MASK_SHORT = "••••";
