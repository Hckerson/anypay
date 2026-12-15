import {
    ArrowDataTransferHorizontalIcon,
    ArrowDown01Icon,
    ArrowDownRight01Icon,
    ArrowUp01Icon,
    ArrowUpDownIcon,
    ArrowUpRight01Icon,
    ChartLineData01Icon,
    Download01Icon,
    Home01Icon,
    Layers01Icon,
    Link01Icon,
    Notification03Icon,
    PlusSignIcon,
    Search01Icon,
    SecurityCheckIcon,
    SentIcon,
    ViewIcon,
    ViewOffSlashIcon,
    Wallet01Icon,
} from "@hugeicons/core-free-icons";
import type { FeedKind } from "@/lib/types/preview";

export const HB_ICON = {
    home: Home01Icon,
    wallet: Wallet01Icon,
    chart: ChartLineData01Icon,
    swap: ArrowDataTransferHorizontalIcon,
    layers: Layers01Icon,
    shield: SecurityCheckIcon,
    bell: Notification03Icon,
    search: Search01Icon,
    eye: ViewIcon,
    eyeoff: ViewOffSlashIcon,
    up: ArrowUpRight01Icon,
    down: ArrowDownRight01Icon,
    plus: PlusSignIcon,
    send: SentIcon,
    recv: Download01Icon,
    share: Link01Icon,
    sort: ArrowUpDownIcon,
    sortd: ArrowDown01Icon,
    sortu: ArrowUp01Icon,
} as const;

export const HB_FEED_ICON_OF: Record<FeedKind, (typeof HB_ICON)[keyof typeof HB_ICON]> = {
    buy: PlusSignIcon,
    sell: SentIcon,
    swap: ArrowDataTransferHorizontalIcon,
    recv: Download01Icon,
    other: Layers01Icon,
};

export const HB_STROKE = 1.8;
