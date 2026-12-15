import type {
    ActivityItemDto,
    FxResponseDto,
    HistoryRange,
    PreviewResponseDto,
    TokenHistoryResponseDto,
    TokenOptionDto,
    WalletActivityResponseDto,
} from "@/lib/contract/schemas";

export type HoldingSortKey = "value" | "change" | "price";

export type HoldingSort = { key: HoldingSortKey; desc: boolean } | null;

export type HoldingRow = {
    option: TokenOptionDto;
    symbol: string;
    name: string;
    price: number;
    change: number | null;
    value: number;
    share: number;
    identity: number;
    week: number[];
};

export type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };

export type TickerItem = { key: string; symbol: string; price: number; change: number | null; series: number[] };

export type FeedKind = "buy" | "sell" | "swap" | "recv" | "other";

export type FeedItem = {
    key: string;
    kind: FeedKind;
    title: string;
    sub: string;
    value: string | null;
    meta: string;
    href: string;
    failed: boolean;
};

export type AllocationSlice = { key: string; label: string; share: number; identity: number; mint: string | null };

export type PreviewSeed = {
    scan: PreviewResponseDto | null;
    activity: WalletActivityResponseDto | null;
    history: Record<string, TokenHistoryResponseDto>;
    fx: FxResponseDto | null;
};

export type HistoryKey = `${string}:${HistoryRange}`;

export type ActivityItem = ActivityItemDto;

export type PreviewAction = "preview" | "payBill" | "invoice" | "copy";

export type WalletAccount = { id: string; name: string; address: string };
