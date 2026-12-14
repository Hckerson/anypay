import type { ActivityItemDto, PreviewResponseDto } from "@/lib/contract/schemas";
import { explorerTxUrl } from "@/lib/explorer";
import { formatToken, formatUsdc } from "@/lib/money";
import { tokenLabel } from "@/lib/pay/picker";
import { TICKER_REFERENCE_MINTS } from "@/lib/preview/constants";
import { FEED_COPY } from "@/lib/preview/copy";
import { relativeTime } from "@/lib/time";
import type { FeedItem, FeedKind } from "@/lib/types/preview";

const FEED_PLACES = 3;

const KIND: Record<ActivityItemDto["kind"], FeedKind> = {
    RECEIVED: "recv",
    SENT: "sell",
    SWAP: "swap",
    OTHER: "other",
};

const symbolMap = (scan: PreviewResponseDto | undefined): Map<string, string> => {
    const map = new Map<string, string>(TICKER_REFERENCE_MINTS.map((t) => [t.mint, t.symbol]));
    for (const t of [...(scan?.tokens ?? []), ...(scan?.excluded ?? [])]) map.set(t.mint, tokenLabel(t.symbol, t.name, t.mint));
    return map;
};

export const toFeed = (items: readonly ActivityItemDto[], scan: PreviewResponseDto | undefined, now: number | null): FeedItem[] => {
    const symbols = symbolMap(scan);
    const amount = (i: number, item: ActivityItemDto) => {
        const change = item.changes[i];
        if (!change) return "";
        const magnitude = change.deltaBaseUnits.replace("-", "");
        return formatToken(magnitude, change.decimals, symbols.get(change.mint) ?? tokenLabel(null, null, change.mint), FEED_PLACES);
    };
    return items.map((item) => {
        const kind = item.failed ? "other" : KIND[item.kind];
        const lead = amount(0, item);
        const other = item.changes.find((c, i) => i > 0 && c.deltaBaseUnits.startsWith("-") !== item.changes[0].deltaBaseUnits.startsWith("-"));
        const second = other ? amount(item.changes.indexOf(other), item) : "";
        const leadOut = item.changes[0]?.deltaBaseUnits.startsWith("-") ?? false;
        const [from, to] = leadOut ? [lead, second] : [second, lead];
        const title = item.failed
            ? FEED_COPY.failed
            : kind === "recv"
              ? FEED_COPY.received(lead)
              : kind === "sell"
                ? FEED_COPY.sent(lead)
                : kind === "swap"
                  ? FEED_COPY.swapped(from.split(" ").pop() ?? from, to.split(" ").pop() ?? to)
                  : FEED_COPY.other;
        const sub = item.failed ? FEED_COPY.failedSub : kind === "swap" ? FEED_COPY.swapSub(from, to) : kind === "other" ? FEED_COPY.otherSub : `${item.signature.slice(0, 4)}…${item.signature.slice(-4)}`;
        const sign = kind === "recv" ? "+" : kind === "sell" ? "-" : "";
        return {
            key: item.signature,
            kind,
            title,
            sub,
            value: item.valueUsdMicro ? `${sign}${formatUsdc(item.valueUsdMicro)}` : null,
            meta: item.blockTime && now !== null ? relativeTime(item.blockTime, now) : FEED_COPY.pending,
            href: explorerTxUrl(item.signature, "MAINNET"),
            failed: item.failed,
        };
    });
};
