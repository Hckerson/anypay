import { HugeiconsIcon } from "@hugeicons/react";
import type { CSSProperties } from "react";
import { MASK_SHORT } from "@/lib/preview/constants";
import { FEED_COPY } from "@/lib/preview/copy";
import type { FeedItem } from "@/lib/types/preview";
import { HB_NUM } from "@/lib/ui/hb-crypto";
import { HB_FEED_ICON, HB_FEED_ITEM, HB_FEED_META, HB_FEED_SUB, HB_FEED_TITLE, HB_FEED_TONE, HB_FEED_VALUE } from "@/lib/ui/hb-crypto-data";
import { HB_FEED_ICON_OF, HB_STROKE } from "@/lib/ui/hb-crypto-icons";
import { cn } from "@/lib/utils/cn";

type HbFeedRowProps = { item: FeedItem; index: number; masked: boolean };

const FEED_DELAY_MS = 300;
const FEED_STEP_MS = 70;

export function HbFeedRow({ item, index, masked }: HbFeedRowProps) {
    return (
        <li className={HB_FEED_ITEM} style={{ animationDelay: `${FEED_DELAY_MS + index * FEED_STEP_MS}ms` } as CSSProperties}>
            <span className={cn(HB_FEED_ICON, HB_FEED_TONE[item.kind])}>
                <HugeiconsIcon icon={HB_FEED_ICON_OF[item.kind]} strokeWidth={HB_STROKE} className="size-3.75" aria-hidden />
            </span>
            <div className="min-w-0">
                <a href={item.href} target="_blank" rel="noreferrer" className={cn(HB_FEED_TITLE, "hover:underline")}>
                    {item.title}
                    <span className="sr-only">{` ${FEED_COPY.viewOn}`}</span>
                </a>
                <span className={HB_FEED_SUB}>{item.sub}</span>
            </div>
            <div className={cn(HB_FEED_VALUE, HB_NUM)}>
                {item.value === null ? "–" : masked ? MASK_SHORT : item.value}
                <span className={HB_FEED_META}>{item.meta}</span>
            </div>
        </li>
    );
}
