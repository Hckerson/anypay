"use client";

import type { CSSProperties } from "react";
import { HbFeedRow } from "@/components/features/hb-feed-row";
import { Button } from "@/components/ui/button";
import type { PreviewResponseDto, WalletActivityResponseDto } from "@/lib/contract/schemas";
import { useClientNow } from "@/lib/hooks/use-client-now";
import { PREVIEW_ANCHOR } from "@/lib/preview/constants";
import { DASH_COPY, FEED_COPY } from "@/lib/preview/copy";
import { toFeed } from "@/lib/preview/feed";
import { HB_CARD, HB_CARD_HEAD, HB_CARD_SUB, HB_CARD_TITLE, HB_ERROR } from "@/lib/ui/hb-crypto";
import { HB_FEED } from "@/lib/ui/hb-crypto-data";

type PreviewActivityCardProps = {
    activity: WalletActivityResponseDto | undefined;
    scan: PreviewResponseDto | undefined;
    pending: boolean;
    failed: boolean;
    masked: boolean;
    onRetry: () => void;
};

export function PreviewActivityCard({ activity, scan, pending, failed, masked, onRetry }: PreviewActivityCardProps) {
    const now = useClientNow();
    const feed = toFeed(activity?.items ?? [], scan, now);
    return (
        <section id={PREVIEW_ANCHOR.activity} className={HB_CARD} style={{ "--d": 3 } as CSSProperties} aria-label={DASH_COPY.activity} aria-busy={pending}>
            <div className={HB_CARD_HEAD}>
                <div>
                    <h3 className={HB_CARD_TITLE}>{DASH_COPY.activity}</h3>
                    <p className={HB_CARD_SUB}>{activity ? FEED_COPY.source(activity.source) : DASH_COPY.activitySub}</p>
                </div>
            </div>
            {failed ? (
                <div className={HB_ERROR} role="alert">
                    {DASH_COPY.activityError}
                    <Button variant="outline" size="xs" onClick={onRetry}>
                        {DASH_COPY.retry}
                    </Button>
                </div>
            ) : !pending && feed.length === 0 ? (
                <p className={HB_ERROR}>{DASH_COPY.activityEmpty}</p>
            ) : (
                <ul className={HB_FEED}>
                    {feed.map((item, i) => (
                        <HbFeedRow key={item.key} item={item} index={i} masked={masked} />
                    ))}
                </ul>
            )}
        </section>
    );
}
