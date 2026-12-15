"use client";

import { Notification03Icon } from "@hugeicons/core-free-icons";
import { type ReactNode, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { NotificationRow } from "@/components/layout/notification-row";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { LOGIN_ROUTE } from "@/lib/constants";
import {
    NOTIFICATIONS_EMPTY,
    NOTIFICATIONS_FAILED,
    NOTIFICATIONS_GUEST,
    NOTIFICATIONS_LABEL,
    NOTIFICATIONS_SIGN_IN,
    notificationsButtonLabel,
    UNREAD_BADGE_MAX,
} from "@/lib/dashboard/constants";
import { useMarkNotificationsSeen } from "@/lib/hooks/use-mark-notifications-seen";
import { useNotifications } from "@/lib/hooks/use-notifications";

type NotificationsBellProps = {
    role: keyof typeof NOTIFICATIONS_EMPTY;
    triggerClassName?: string;
    iconClassName?: string;
    unreadMark?: ReactNode;
    guest?: boolean;
};

export function NotificationsBell({ role, triggerClassName, iconClassName, unreadMark, guest = false }: NotificationsBellProps) {
    const { data, isError } = useNotifications(!guest);
    const markSeen = useMarkNotificationsSeen();
    const [open, setOpen] = useState(false);
    const unread = data?.unread ?? 0;
    const items = data?.items ?? [];
    return (
        <Popover
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (next && unread > 0) markSeen.mutate();
            }}
        >
            <PopoverTrigger
                aria-label={notificationsButtonLabel(unread)}
                className={
                    triggerClassName ??
                    "relative grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background-alt text-text-secondary transition-colors duration-(--durations-fast) motion-reduce:transition-none hover:bg-wash-hover hover:text-text pointer-coarse:size-touch-min"
                }
            >
                <HugeiconsIcon icon={Notification03Icon} strokeWidth={1.8} className={iconClassName ?? "size-icon-sm"} />
                {unread > 0 && unreadMark ? unreadMark : null}
                {unread > 0 && !unreadMark ? (
                    <span aria-hidden className="figure absolute top-1.25 end-1.25 grid h-3.75 min-w-3.75 place-items-center rounded-full border-2 border-background-alt bg-accent px-1 text-micro leading-2.75 font-bold text-text-inverse">
                        {unread > UNREAD_BADGE_MAX ? `${UNREAD_BADGE_MAX}+` : unread}
                    </span>
                ) : null}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-2">
                <PopoverTitle className="px-2 pt-1 pb-2">{NOTIFICATIONS_LABEL}</PopoverTitle>
                {guest ? (
                    <div className="flex flex-col items-start gap-3 px-2 pb-2">
                        <p className="m-0 text-sm text-text-secondary">{NOTIFICATIONS_GUEST}</p>
                        <Button size="xs" render={<Link href={LOGIN_ROUTE} onClick={() => setOpen(false)} />}>
                            {NOTIFICATIONS_SIGN_IN}
                        </Button>
                    </div>
                ) : null}
                {!guest && isError ? <p className="px-2 pb-2 text-sm text-text-secondary">{NOTIFICATIONS_FAILED}</p> : null}
                {!guest && !isError && items.length === 0 ? <p className="px-2 pb-2 text-sm text-text-secondary">{NOTIFICATIONS_EMPTY[role]}</p> : null}
                {items.length > 0 ? (
                    <ul className="max-h-96 overflow-y-auto">
                        {items.map((item) => (
                            <NotificationRow key={item.id} item={item} onOpen={() => setOpen(false)} />
                        ))}
                    </ul>
                ) : null}
            </PopoverContent>
        </Popover>
    );
}
