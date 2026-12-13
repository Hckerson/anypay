import { Alert02Icon, CheckmarkCircle02Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import type { NotificationResponseDto } from "@/lib/contract/schemas";
import { payRoute, receiptRoute } from "@/lib/constants";
import { NEW_LABEL, NOTIFICATION_COPY, userRoute } from "@/lib/dashboard/constants";
import { formatFiat } from "@/lib/money";
import { relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils/cn";

const ICONS = {
    USER_JOINED: { icon: UserAdd01Icon, tone: "text-text-secondary" },
    BILL_PAID: { icon: CheckmarkCircle02Icon, tone: "text-success" },
    BILL_NEEDS_REVIEW: { icon: Alert02Icon, tone: "text-error" },
} as const;

const describe = (item: NotificationResponseDto) => {
    const amount = item.fiatMinor && item.fiatCurrency ? formatFiat(item.fiatMinor, item.fiatCurrency) : "";
    if (item.kind === "USER_JOINED") return { text: NOTIFICATION_COPY.USER_JOINED(item.userName ?? ""), href: userRoute(item.userId ?? "") };
    if (item.kind === "BILL_PAID") return { text: NOTIFICATION_COPY.BILL_PAID(amount), href: receiptRoute(item.invoiceId ?? "") };
    return { text: NOTIFICATION_COPY.BILL_NEEDS_REVIEW(amount), href: payRoute(item.invoiceId ?? "") };
};

export function NotificationRow({ item, onOpen }: { item: NotificationResponseDto; onOpen: () => void }) {
    const { text, href } = describe(item);
    const { icon, tone } = ICONS[item.kind];
    return (
        <li>
            <Link href={href} onClick={onOpen} className="flex gap-3 rounded-md px-2 py-2 transition-colors duration-(--durations-fast) hover:bg-wash-hover">
                <HugeiconsIcon icon={icon} strokeWidth={1.8} className={cn("mt-0.5 size-icon-sm shrink-0", tone)} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm text-text">{text}</span>
                    <span className="text-caption text-text-secondary">
                        {item.unread ? <span className="font-medium text-primary-dark">{NEW_LABEL} · </span> : null}
                        <time dateTime={item.at}>{relativeTime(item.at)}</time>
                    </span>
                </span>
            </Link>
        </li>
    );
}
